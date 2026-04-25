package com.traceflow.Traceflow.Service.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.traceflow.Traceflow.Service.dto.ChatRequestDTO;
import com.traceflow.Traceflow.Service.dto.ChatResponseDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {

    private static final int MAX_TOOL_ROUNDS = 4;
    private static final int MAX_HISTORY_MESSAGES = 12;

    private final ChatToolExecutor chatToolExecutor;
    private final ObjectMapper objectMapper;
    private final Map<String, List<Map<String, Object>>> sessionHistory = new ConcurrentHashMap<>();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${traceflow.ai.provider:openai}")
    private String provider;

    @Value("${traceflow.ai.openai.api-key:}")
    private String openAiApiKey;

    @Value("${traceflow.ai.openai.model:gpt-4o}")
    private String openAiModel;

    @Value("${traceflow.ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${traceflow.ai.gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    public ChatResponseDTO chat(ChatRequestDTO request) {
        String sessionId = request.getSessionId() == null || request.getSessionId().isBlank()
                ? UUID.randomUUID().toString()
                : request.getSessionId();

        try {
            List<Map<String, Object>> messages = buildMessages(sessionId, request.getMessage());
            String answer = switch (provider.toLowerCase()) {
                case "openai" -> {
                    if (openAiApiKey == null || openAiApiKey.isBlank()) {
                        yield "Chat is ready, but OPENAI_API_KEY is not configured on the backend.";
                    }
                    yield runOpenAiToolLoop(messages);
                }
                case "gemini" -> {
                    if (geminiApiKey == null || geminiApiKey.isBlank()) {
                        yield "Chat is ready, but GEMINI_API_KEY is not configured on the backend.";
                    }
                    yield runGeminiToolLoop(messages);
                }
                default -> "Chat is configured for an unsupported provider: " + provider;
            };
            remember(sessionId, Map.of("role", "assistant", "content", answer));

            return ChatResponseDTO.builder()
                    .sessionId(sessionId)
                    .response(answer)
                    .build();
        } catch (Exception e) {
            log.error("TraceFlow chat request failed", e);
            return ChatResponseDTO.builder()
                    .sessionId(sessionId)
                    .response("I could not complete that analysis: " + describeException(e))
                    .build();
        }
    }

    private List<Map<String, Object>> buildMessages(String sessionId, String userMessage) {
        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(Map.of(
                "role", "system",
                "content", systemPrompt()
        ));
        messages.addAll(sessionHistory.getOrDefault(sessionId, List.of()));
        Map<String, Object> userEntry = Map.of("role", "user", "content", userMessage == null ? "" : userMessage);
        messages.add(userEntry);
        remember(sessionId, userEntry);
        return messages;
    }

    private String runOpenAiToolLoop(List<Map<String, Object>> messages) throws IOException, InterruptedException {
        for (int round = 0; round < MAX_TOOL_ROUNDS; round++) {
            JsonNode response = createChatCompletion(messages);
            JsonNode message = response.path("choices").path(0).path("message");
            JsonNode toolCalls = message.path("tool_calls");

            if (!toolCalls.isArray() || toolCalls.isEmpty()) {
                return message.path("content").asText("I could not produce a response.");
            }

            messages.add(objectMapper.convertValue(message, Map.class));

            for (JsonNode toolCall : toolCalls) {
                String toolCallId = toolCall.path("id").asText();
                String toolName = toolCall.path("function").path("name").asText();
                String arguments = toolCall.path("function").path("arguments").asText("{}");
                String toolResult = chatToolExecutor.execute(toolName, arguments);

                Map<String, Object> toolMessage = new LinkedHashMap<>();
                toolMessage.put("role", "tool");
                toolMessage.put("tool_call_id", toolCallId);
                toolMessage.put("content", toolResult);
                messages.add(toolMessage);
            }
        }

        return "I used the available tools, but the analysis needed too many tool calls. Try narrowing the question.";
    }

    private String runGeminiToolLoop(List<Map<String, Object>> messages) throws IOException, InterruptedException {
        List<Map<String, Object>> contents = new ArrayList<>(toGeminiContents(messages));

        for (int round = 0; round < MAX_TOOL_ROUNDS; round++) {
            JsonNode response = generateGeminiContent(contents);
            JsonNode content = response.path("candidates").path(0).path("content");
            JsonNode parts = content.path("parts");
            List<JsonNode> functionCalls = new ArrayList<>();
            StringBuilder text = new StringBuilder();

            if (parts.isArray()) {
                for (JsonNode part : parts) {
                    if (part.has("functionCall")) {
                        functionCalls.add(part.path("functionCall"));
                    }
                    if (part.has("text")) {
                        text.append(part.path("text").asText());
                    }
                }
            }

            if (functionCalls.isEmpty()) {
                String finalText = text.toString().trim();
                return finalText.isBlank() ? "I could not produce a response." : finalText;
            }

            contents.add(objectMapper.convertValue(content, Map.class));

            for (JsonNode functionCall : functionCalls) {
                String toolName = functionCall.path("name").asText();
                String arguments = objectMapper.writeValueAsString(functionCall.path("args"));
                String toolResult = chatToolExecutor.execute(toolName, arguments);
                Object parsedResult = objectMapper.readValue(toolResult, Object.class);

                Map<String, Object> functionResponse = new LinkedHashMap<>();
                functionResponse.put("name", toolName);
                functionResponse.put("response", Map.of("result", parsedResult == null ? Map.of() : parsedResult));

                contents.add(Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("functionResponse", functionResponse))
                ));
            }
        }

        return "I used the available tools, but the analysis needed too many tool calls. Try narrowing the question.";
    }

    private JsonNode createChatCompletion(List<Map<String, Object>> messages) throws IOException, InterruptedException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", openAiModel);
        body.put("messages", messages);
        body.put("tools", toolDefinitions());
        body.put("tool_choice", "auto");
        body.put("temperature", 0.2);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + openAiApiKey)
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("OpenAI API returned HTTP " + response.statusCode() + ": " + response.body());
        }

        return objectMapper.readTree(response.body());
    }

    private JsonNode generateGeminiContent(List<Map<String, Object>> contents) throws IOException, InterruptedException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt()))));
        body.put("contents", contents);
        body.put("tools", List.of(Map.of("functionDeclarations", geminiToolDeclarations())));
        body.put("toolConfig", Map.of(
                "functionCallingConfig", Map.of("mode", "AUTO")
        ));
        body.put("generationConfig", Map.of("temperature", 0.2));

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel
                + ":generateContent?key="
                + geminiApiKey;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("Gemini API returned HTTP " + response.statusCode() + ": " + response.body());
        }

        return objectMapper.readTree(response.body());
    }

    private List<Map<String, Object>> toGeminiContents(List<Map<String, Object>> messages) {
        return messages.stream()
                .filter(message -> !"system".equals(message.get("role")))
                .map(message -> {
                    String role = "assistant".equals(message.get("role")) ? "model" : "user";
                    String content = Objects.toString(message.get("content"), "");
                    return Map.of(
                            "role", role,
                            "parts", List.of(Map.of("text", content))
                    );
                })
                .toList();
    }

    private String describeException(Exception e) {
        if (e.getMessage() != null && !e.getMessage().isBlank()) {
            return e.getMessage();
        }
        if (e.getCause() != null && e.getCause().getMessage() != null && !e.getCause().getMessage().isBlank()) {
            return e.getCause().getMessage();
        }
        return e.getClass().getSimpleName();
    }

    private void remember(String sessionId, Map<String, Object> message) {
        sessionHistory.compute(sessionId, (key, current) -> {
            List<Map<String, Object>> next = current == null ? new ArrayList<>() : new ArrayList<>(current);
            next.add(message);
            if (next.size() > MAX_HISTORY_MESSAGES) {
                return new ArrayList<>(next.subList(next.size() - MAX_HISTORY_MESSAGES, next.size()));
            }
            return next;
        });
    }

    private List<Map<String, Object>> toolDefinitions() {
        return List.of(
                tool("get_service_names", "Return all known service names.", objectSchema(Map.of())),
                tool("get_error_rate", "Return error rate percentage for one service.", objectSchema(Map.of(
                        "serviceName", stringSchema("Service name to analyze."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ), List.of("serviceName"))),
                tool("get_average_latency", "Return average, P50, P95, and P99 latency for one service.", objectSchema(Map.of(
                        "serviceName", stringSchema("Service name to analyze."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ), List.of("serviceName"))),
                tool("get_failing_services", "Return services with error rate greater than or equal to a threshold.", objectSchema(Map.of(
                        "thresholdPercent", numberSchema("Error-rate threshold percentage. Default is 5."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ))),
                tool("get_trace_summary", "Return trace summaries filtered by optional status and time range.", objectSchema(Map.of(
                        "status", enumSchema("Optional trace status.", List.of("OK", "ERROR")),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp."),
                        "limit", integerSchema("Maximum number of traces to return. Default is 10.")
                ))),
                tool("get_slow_traces", "Return traces slower than a duration threshold.", objectSchema(Map.of(
                        "thresholdMs", integerSchema("Slow-trace threshold in milliseconds. Default is 1000."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp."),
                        "limit", integerSchema("Maximum number of traces to return. Default is 10.")
                ))),
                tool("get_service_dependency_map", "Return caller-to-callee service dependencies.", objectSchema(Map.of(
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                )))
        );
    }

    private List<Map<String, Object>> geminiToolDeclarations() {
        return List.of(
                functionDeclaration("get_service_names", "Return all known service names.", objectSchema(Map.of())),
                functionDeclaration("get_error_rate", "Return error rate percentage for one service.", objectSchema(Map.of(
                        "serviceName", stringSchema("Service name to analyze."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ), List.of("serviceName"))),
                functionDeclaration("get_average_latency", "Return average, P50, P95, and P99 latency for one service.", objectSchema(Map.of(
                        "serviceName", stringSchema("Service name to analyze."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ), List.of("serviceName"))),
                functionDeclaration("get_failing_services", "Return services with error rate greater than or equal to a threshold.", objectSchema(Map.of(
                        "thresholdPercent", numberSchema("Error-rate threshold percentage. Default is 5."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                ))),
                functionDeclaration("get_trace_summary", "Return trace summaries filtered by optional status and time range.", objectSchema(Map.of(
                        "status", enumSchema("Optional trace status.", List.of("OK", "ERROR")),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp."),
                        "limit", integerSchema("Maximum number of traces to return. Default is 10.")
                ))),
                functionDeclaration("get_slow_traces", "Return traces slower than a duration threshold.", objectSchema(Map.of(
                        "thresholdMs", integerSchema("Slow-trace threshold in milliseconds. Default is 1000."),
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp."),
                        "limit", integerSchema("Maximum number of traces to return. Default is 10.")
                ))),
                functionDeclaration("get_service_dependency_map", "Return caller-to-callee service dependencies.", objectSchema(Map.of(
                        "from", stringSchema("Optional ISO-8601 start timestamp."),
                        "to", stringSchema("Optional ISO-8601 end timestamp.")
                )))
        );
    }

    private Map<String, Object> functionDeclaration(String name, String description, Map<String, Object> parameters) {
        return Map.of(
                "name", name,
                "description", description,
                "parameters", parameters
        );
    }

    private String systemPrompt() {
        return """
                You are Tracy, TraceFlow's observability assistant.
                Answer questions about distributed traces using the provided tools.
                Prefer concise, operational answers with concrete service names, percentages, durations, and trace IDs.
                If a question asks about "today" and no date range is given, call tools without a date range and state that the result is based on currently stored spans.
                Never invent metrics. If tools return no data, say that no matching spans were found.
                """;
    }

    private Map<String, Object> tool(String name, String description, Map<String, Object> parameters) {
        return Map.of(
                "type", "function",
                "function", Map.of(
                        "name", name,
                        "description", description,
                        "parameters", parameters
                )
        );
    }

    private Map<String, Object> objectSchema(Map<String, Object> properties) {
        return objectSchema(properties, List.of());
    }

    private Map<String, Object> objectSchema(Map<String, Object> properties, List<String> required) {
        return Map.of(
                "type", "object",
                "properties", properties,
                "required", required
        );
    }

    private Map<String, Object> stringSchema(String description) {
        return Map.of("type", "string", "description", description);
    }

    private Map<String, Object> numberSchema(String description) {
        return Map.of("type", "number", "description", description);
    }

    private Map<String, Object> integerSchema(String description) {
        return Map.of("type", "integer", "description", description);
    }

    private Map<String, Object> enumSchema(String description, List<String> values) {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "string");
        schema.put("description", description);
        schema.put("enum", values);
        return schema;
    }
}
