package com.traceflow.Traceflow.Service.service;


import com.traceflow.Traceflow.Service.dto.SpanNodeDTO;
import com.traceflow.Traceflow.Service.dto.TraceDetailDTO;
import com.traceflow.Traceflow.Service.dto.TraceFilterRequest;
import com.traceflow.Traceflow.Service.dto.TraceSummaryDTO;
import com.traceflow.Traceflow.Service.exception.TraceNotFoundException;
import com.traceflow.Traceflow.Service.model.Span;
import com.traceflow.Traceflow.Service.repository.SpanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class TraceService {

    private final SpanRepository spanRepository;

    public List<TraceSummaryDTO> getTraces() {
        // Get all spans, group by traceId
        List<Span> allSpans = spanRepository.findAll();

        // Group spans by traceId
        Map<String, List<Span>> grouped = allSpans.stream()
                .collect(Collectors.groupingBy(Span::getTraceId));

        // Build one summary per trace
        return grouped.entrySet().stream()
                .map(entry -> buildSummary(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(TraceSummaryDTO::getTimestamp).reversed())
                .collect(Collectors.toList());
    }

    private TraceSummaryDTO buildSummary(String traceId, List<Span> spans) {
        // Root span is the one with no parentSpanId
        Span rootSpan = spans.stream()
                .filter(s -> s.getParentSpanId() == null)
                .findFirst()
                .orElse(spans.get(0));

        // If any span is ERROR, the whole trace is ERROR
        String overallStatus = spans.stream()
                .anyMatch(s -> "ERROR".equals(s.getStatus())) ? "ERROR" : "OK";

        // Total duration = end of last span - start of first span
        Instant earliest = spans.stream()
                .map(Span::getStartTime)
                .min(Comparator.naturalOrder())
                .orElse(rootSpan.getStartTime());

        Instant latest = spans.stream()
                .map(Span::getEndTime)
                .max(Comparator.naturalOrder())
                .orElse(rootSpan.getEndTime());

        long totalDuration = latest.toEpochMilli() - earliest.toEpochMilli();

        return TraceSummaryDTO.builder()
                .traceId(traceId)
                .rootServiceName(rootSpan.getServiceName())
                .status(overallStatus)
                .durationMs(totalDuration)
                .timestamp(rootSpan.getStartTime())
                .build();
    }

    public TraceDetailDTO getTraceById(String traceId) {
        List<Span> allSpans = spanRepository.findByTraceId(traceId);

        if (allSpans.isEmpty()) {
            throw new TraceNotFoundException(traceId);
        }

        // Build a map of ALL spans by spanId — including CLIENT spans
        Map<String, Span> allSpansById = allSpans.stream()
                .collect(Collectors.toMap(Span::getSpanId, span -> span));

        // Keep only SERVER spans for display
        List<Span> serverSpans = allSpans.stream()
                .filter(s -> "SPAN_KIND_SERVER".equals(s.getSpanKind()))
                .collect(Collectors.toList());

        // Build node map from SERVER spans only
        Map<String, SpanNodeDTO> nodeMap = serverSpans.stream()
                .collect(Collectors.toMap(
                        Span::getSpanId,
                        span -> SpanNodeDTO.builder()
                                .spanId(span.getSpanId())
                                .parentSpanId(span.getParentSpanId())
                                .serviceName(span.getServiceName())
                                .operationName(span.getOperationName())
                                .startTime(span.getStartTime())
                                .endTime(span.getEndTime())
                                .durationMs(span.getDurationMs())
                                .status("ERROR".equals(span.getStatus()) ? "ERROR" : "OK")
                                .errorMessage(span.getErrorMessage())
                                .children(new ArrayList<>())
                                .build()
                ));

        // Wire children to parents — resolving through CLIENT spans
        SpanNodeDTO root = null;

        for (SpanNodeDTO node : nodeMap.values()) {
            String parentSpanId = node.getParentSpanId();

            if (parentSpanId == null) {
                // No parent — this is the root
                root = node;
                continue;
            }

            // Walk up through CLIENT/INTERNAL spans to find the nearest SERVER parent
            String resolvedParentId = resolveServerParent(parentSpanId, allSpansById);

            if (resolvedParentId == null) {
                // Could not resolve — treat as root
                root = node;
            } else {
                SpanNodeDTO parentNode = nodeMap.get(resolvedParentId);
                if (parentNode != null) {
                    parentNode.getChildren().add(node);
                }
            }
        }

        return TraceDetailDTO.builder()
                .traceId(traceId)
                .rootNode(root)
                .totalSpans(serverSpans.size())
                .build();
    }

    // Walk up the span tree through CLIENT spans until we hit a SERVER span
    private String resolveServerParent(String spanId, Map<String, Span> allSpansById) {
        Span current = allSpansById.get(spanId);

        while (current != null) {
            if ("SPAN_KIND_SERVER".equals(current.getSpanKind())) {
                return current.getSpanId();
            }
            // Current span is CLIENT/INTERNAL — go up to its parent
            current = allSpansById.get(current.getParentSpanId());
        }

        return null;
    }

    public List<TraceSummaryDTO> getFilteredTraces(TraceFilterRequest filter) {
        List<Span> spans;

        // If search query exists, use search — ignore other filters
        if (filter.getSearch() != null && !filter.getSearch().isBlank()) {
            spans = spanRepository.searchSpans(filter.getSearch().trim());
        } else {
            // Normalize status — frontend sends "ERROR"/"OK", DB stores "ERROR"/"OK"
            String status = filter.getStatus();
            if ("ALL".equalsIgnoreCase(status)) status = null;

            spans = spanRepository.findByFilters(
                    filter.getServiceName(),
                    status,
                    filter.getFrom(),
                    filter.getTo()
            );
        }

        // Group by traceId and build summaries — same logic as getTraces()
        Map<String, List<Span>> grouped = spans.stream()
                .collect(Collectors.groupingBy(Span::getTraceId));

        return grouped.entrySet().stream()
                .map(entry -> buildSummary(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(TraceSummaryDTO::getTimestamp).reversed())
                .collect(Collectors.toList());
    }

    public List<String> getServiceNames() {
        return spanRepository.findDistinctServiceNames();
    }
}

