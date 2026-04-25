package com.traceflow.Traceflow.Service.service;


import com.traceflow.Traceflow.Service.repository.SpanRepository;
import io.opentelemetry.proto.collector.trace.v1.ExportTraceServiceRequest;
import io.opentelemetry.proto.resource.v1.Resource;
import io.opentelemetry.proto.trace.v1.ResourceSpans;
import io.opentelemetry.proto.trace.v1.ScopeSpans;
import io.opentelemetry.proto.trace.v1.Span;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@Slf4j
@RequiredArgsConstructor
public class CollectorService {

    private final SpanRepository spanRepository;

    public void storeSpans(byte[] rawBytes) {
        try {
            // Parse the raw bytes into the OTel proto object
            ExportTraceServiceRequest request = ExportTraceServiceRequest.parseFrom(rawBytes);

            // The structure is: Request → ResourceSpans → ScopeSpans → Span
            for (ResourceSpans resourceSpans : request.getResourceSpansList()) {

                // Extract service name from the Resource attributes
                String serviceName = extractServiceName(resourceSpans.getResource());

                for (ScopeSpans scopeSpans : resourceSpans.getScopeSpansList()) {
                    for (Span protoSpan : scopeSpans.getSpansList()) {

                        // Map proto span to your entity
                        com.traceflow.Traceflow.Service.model.Span entity = mapToEntity(protoSpan, serviceName);
                        spanRepository.save(entity);

                        log.info("Saved span: {} for service: {} traceId: {}",
                                entity.getSpanId(), entity.getServiceName(), entity.getTraceId());
                    }
                }
            }

        } catch (Exception e) {
            log.error("Failed to parse OTLP payload: {}", e.getMessage());
        }
    }

    private String extractServiceName(Resource resource) {
        // OTel puts service.name as a key-value attribute on the Resource
        return resource.getAttributesList().stream()
                .filter(attr -> attr.getKey().equals("service.name"))
                .findFirst()
                .map(attr -> attr.getValue().getStringValue())
                .orElse("unknown-service");
    }

    private com.traceflow.Traceflow.Service.model.Span mapToEntity(Span protoSpan, String serviceName) {
        String traceId = bytesToHex(protoSpan.getTraceId().toByteArray());
        String spanId = bytesToHex(protoSpan.getSpanId().toByteArray());
        String parentSpanId = protoSpan.getParentSpanId().isEmpty()
                ? null
                : bytesToHex(protoSpan.getParentSpanId().toByteArray());

        // OTel timestamps are in nanoseconds — convert to milliseconds
        long startMs = protoSpan.getStartTimeUnixNano() / 1_000_000;
        long endMs = protoSpan.getEndTimeUnixNano() / 1_000_000;
        long durationMs = endMs - startMs;

        // Map OTel status code to readable string
        Long code = getIntAttribute(protoSpan, "http.response.status_code");

        String status = switch (code != null ? code.intValue() : -1) {
            case 200 -> "OK";
            case 400, 500 -> "ERROR";
            default -> "UNSET";
        };

        // Extract error message from span events if status is ERROR
        String errorMessage = null;
        if ("ERROR".equals(status)) {
            errorMessage = protoSpan.getEventsList().stream()
                    .filter(e -> e.getName().equals("exception"))
                    .flatMap(e -> e.getAttributesList().stream())
                    .filter(a -> a.getKey().equals("exception.message"))
                    .findFirst()
                    .map(a -> a.getValue().getStringValue())
                    .orElse(protoSpan.getStatus().getMessage());
        }

        return com.traceflow.Traceflow.Service.model.Span.builder()
                .traceId(traceId)
                .spanId(spanId)
                .parentSpanId(parentSpanId)
                .serviceName(serviceName)
                .operationName(protoSpan.getName())
                .startTime(Instant.ofEpochMilli(startMs))
                .endTime(Instant.ofEpochMilli(endMs))
                .durationMs(durationMs)
                .status(status)
                .errorMessage(errorMessage)
                .attributes("{}")
                .spanKind(protoSpan.getKind().name())
                .build();
    }

    // ByteString from proto is raw bytes — convert to hex string for readability
    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private Long getIntAttribute(Span protoSpan, String key) {
        for (var attr : protoSpan.getAttributesList()) {
            if (key.equals(attr.getKey())) {
                return attr.getValue().getIntValue();
            }
        }
        return null;
    }
}