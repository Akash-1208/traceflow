package com.traceflow.Traceflow.Service.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.traceflow.Traceflow.Service.dto.TraceSummaryDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class ChatToolExecutor {

    private final AnalyticsService analyticsService;
    private final TraceService traceService;
    private final ObjectMapper objectMapper;

    public String execute(String toolName, String argumentsJson) {
        try {
            Map<String, Object> arguments = parseArguments(argumentsJson);
            Object result = switch (toolName) {
                case "get_service_names" -> traceService.getServiceNames();
                case "get_error_rate" -> analyticsService.getErrorRate(
                        requiredString(arguments, "serviceName"),
                        optionalInstant(arguments, "from"),
                        optionalInstant(arguments, "to")
                );
                case "get_average_latency" -> analyticsService.getAverageLatency(
                        requiredString(arguments, "serviceName"),
                        optionalInstant(arguments, "from"),
                        optionalInstant(arguments, "to")
                );
                case "get_failing_services" -> analyticsService.getFailingServices(
                        optionalDouble(arguments, "thresholdPercent", 5),
                        optionalInstant(arguments, "from"),
                        optionalInstant(arguments, "to")
                );
                case "get_trace_summary" -> limit(
                        analyticsService.getTraceSummary(
                                optionalString(arguments, "status"),
                                optionalInstant(arguments, "from"),
                                optionalInstant(arguments, "to")
                        ),
                        optionalInt(arguments, "limit", 10)
                );
                case "get_slow_traces" -> limit(
                        analyticsService.getSlowTraces(
                                optionalLong(arguments, "thresholdMs", 1000),
                                optionalInstant(arguments, "from"),
                                optionalInstant(arguments, "to")
                        ),
                        optionalInt(arguments, "limit", 10)
                );
                case "get_service_dependency_map" -> analyticsService.getServiceDependencyMap(
                        optionalInstant(arguments, "from"),
                        optionalInstant(arguments, "to")
                );
                default -> Map.of("error", "Unknown tool: " + toolName);
            };

            return objectMapper.writeValueAsString(result);
        } catch (Exception e) {
            try {
                return objectMapper.writeValueAsString(Map.of("error", e.getMessage()));
            } catch (JsonProcessingException jsonException) {
                return "{\"error\":\"Tool execution failed\"}";
            }
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseArguments(String argumentsJson) throws JsonProcessingException {
        if (argumentsJson == null || argumentsJson.isBlank()) {
            return Map.of();
        }
        return objectMapper.readValue(argumentsJson, Map.class);
    }

    private List<TraceSummaryDTO> limit(List<TraceSummaryDTO> traces, int limit) {
        return traces.stream().limit(Math.max(1, limit)).toList();
    }

    private String requiredString(Map<String, Object> arguments, String key) {
        String value = optionalString(arguments, key);
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(key + " is required");
        }
        return value;
    }

    private String optionalString(Map<String, Object> arguments, String key) {
        Object value = arguments.get(key);
        return value == null ? null : value.toString();
    }

    private Instant optionalInstant(Map<String, Object> arguments, String key) {
        String value = optionalString(arguments, key);
        if (value == null || value.isBlank()) {
            return null;
        }
        return Instant.parse(value);
    }

    private long optionalLong(Map<String, Object> arguments, String key, long defaultValue) {
        Object value = arguments.get(key);
        if (value == null) {
            return defaultValue;
        }
        if (value instanceof Number number) {
            return number.longValue();
        }
        return Long.parseLong(value.toString());
    }

    private int optionalInt(Map<String, Object> arguments, String key, int defaultValue) {
        Object value = arguments.get(key);
        if (value == null) {
            return defaultValue;
        }
        if (value instanceof Number number) {
            return number.intValue();
        }
        return Integer.parseInt(value.toString());
    }

    private double optionalDouble(Map<String, Object> arguments, String key, double defaultValue) {
        Object value = arguments.get(key);
        if (value == null) {
            return defaultValue;
        }
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        return Double.parseDouble(value.toString());
    }
}
