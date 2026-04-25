package com.traceflow.Traceflow.Service.service;

import com.traceflow.Traceflow.Service.dto.*;
import com.traceflow.Traceflow.Service.model.Span;
import com.traceflow.Traceflow.Service.repository.SpanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final SpanRepository spanRepository;
    private final TraceService traceService;

    public ServiceErrorRateDTO getErrorRate(String serviceName, Instant from, Instant to) {
        List<Span> spans = getServerSpans(serviceName, null, from, to);
        long total = spans.size();
        long errors = countErrors(spans);

        return ServiceErrorRateDTO.builder()
                .serviceName(serviceName)
                .totalSpans(total)
                .errorSpans(errors)
                .errorRatePercent(percent(errors, total))
                .build();
    }

    public ServiceLatencyDTO getAverageLatency(String serviceName, Instant from, Instant to) {
        List<Long> durations = getServerSpans(serviceName, null, from, to).stream()
                .map(Span::getDurationMs)
                .filter(Objects::nonNull)
                .sorted()
                .collect(Collectors.toList());

        double average = durations.stream()
                .mapToLong(Long::longValue)
                .average()
                .orElse(0);

        return ServiceLatencyDTO.builder()
                .serviceName(serviceName)
                .sampleCount(durations.size())
                .averageLatencyMs(average)
                .p50LatencyMs(percentile(durations, 50))
                .p95LatencyMs(percentile(durations, 95))
                .p99LatencyMs(percentile(durations, 99))
                .build();
    }

    public List<FailingServiceDTO> getFailingServices(double thresholdPercent, Instant from, Instant to) {
        Map<String, List<Span>> spansByService = getServerSpans(null, null, from, to).stream()
                .filter(span -> span.getServiceName() != null)
                .collect(Collectors.groupingBy(Span::getServiceName));

        return spansByService.entrySet().stream()
                .map(entry -> {
                    long total = entry.getValue().size();
                    long errors = countErrors(entry.getValue());
                    double errorRate = percent(errors, total);

                    return FailingServiceDTO.builder()
                            .serviceName(entry.getKey())
                            .totalSpans(total)
                            .errorSpans(errors)
                            .errorRatePercent(errorRate)
                            .thresholdPercent(thresholdPercent)
                            .build();
                })
                .filter(service -> service.getErrorRatePercent() >= thresholdPercent)
                .sorted(Comparator.comparing(FailingServiceDTO::getErrorRatePercent).reversed())
                .collect(Collectors.toList());
    }

    public List<TraceSummaryDTO> getTraceSummary(String status, Instant from, Instant to) {
        TraceFilterRequest filter = new TraceFilterRequest();
        filter.setStatus(status);
        filter.setFrom(from);
        filter.setTo(to);
        return traceService.getFilteredTraces(filter);
    }

    public List<TraceSummaryDTO> getSlowTraces(long thresholdMs, Instant from, Instant to) {
        return getTraceSummary(null, from, to).stream()
                .filter(trace -> trace.getDurationMs() != null && trace.getDurationMs() >= thresholdMs)
                .sorted(Comparator.comparing(TraceSummaryDTO::getDurationMs).reversed())
                .collect(Collectors.toList());
    }

    public List<ServiceDependencyDTO> getServiceDependencyMap(Instant from, Instant to) {
        List<Span> allSpans = spanRepository.findByFilters(null, null, from, to);
        Map<String, Span> allSpansById = allSpans.stream()
                .collect(Collectors.toMap(Span::getSpanId, span -> span, (existing, duplicate) -> existing));

        Map<String, DependencyAccumulator> dependencies = new HashMap<>();

        allSpans.stream()
                .filter(this::isServerSpan)
                .filter(span -> span.getParentSpanId() != null)
                .forEach(span -> {
                    Span parent = resolveServerParent(span.getParentSpanId(), allSpansById);
                    if (parent == null || Objects.equals(parent.getServiceName(), span.getServiceName())) {
                        return;
                    }

                    String key = parent.getServiceName() + "->" + span.getServiceName();
                    DependencyAccumulator accumulator = dependencies.computeIfAbsent(
                            key,
                            ignored -> new DependencyAccumulator(parent.getServiceName(), span.getServiceName())
                    );
                    accumulator.add(span);
                });

        return dependencies.values().stream()
                .map(DependencyAccumulator::toDto)
                .sorted(Comparator
                        .comparing(ServiceDependencyDTO::getCallerService)
                        .thenComparing(ServiceDependencyDTO::getCalleeService))
                .collect(Collectors.toList());
    }

    private List<Span> getServerSpans(String serviceName, String status, Instant from, Instant to) {
        return spanRepository.findByFilters(serviceName, status, from, to).stream()
                .filter(this::isServerSpan)
                .collect(Collectors.toList());
    }

    private boolean isServerSpan(Span span) {
        return "SPAN_KIND_SERVER".equals(span.getSpanKind());
    }

    private long countErrors(List<Span> spans) {
        return spans.stream()
                .filter(span -> "ERROR".equals(span.getStatus()))
                .count();
    }

    private double percent(long part, long total) {
        if (total == 0) {
            return 0;
        }
        return (part * 100.0) / total;
    }

    private long percentile(List<Long> sortedDurations, int percentile) {
        if (sortedDurations.isEmpty()) {
            return 0;
        }

        int index = (int) Math.ceil((percentile / 100.0) * sortedDurations.size()) - 1;
        int boundedIndex = Math.min(Math.max(index, 0), sortedDurations.size() - 1);
        return sortedDurations.get(boundedIndex);
    }

    private Span resolveServerParent(String spanId, Map<String, Span> allSpansById) {
        Span current = allSpansById.get(spanId);

        while (current != null) {
            if (isServerSpan(current)) {
                return current;
            }
            current = allSpansById.get(current.getParentSpanId());
        }

        return null;
    }

    private static class DependencyAccumulator {
        private final String callerService;
        private final String calleeService;
        private long callCount;
        private long errorCount;
        private long totalDurationMs;

        private DependencyAccumulator(String callerService, String calleeService) {
            this.callerService = callerService;
            this.calleeService = calleeService;
        }

        private void add(Span span) {
            callCount++;
            if ("ERROR".equals(span.getStatus())) {
                errorCount++;
            }
            if (span.getDurationMs() != null) {
                totalDurationMs += span.getDurationMs();
            }
        }

        private ServiceDependencyDTO toDto() {
            return ServiceDependencyDTO.builder()
                    .callerService(callerService)
                    .calleeService(calleeService)
                    .callCount(callCount)
                    .errorCount(errorCount)
                    .averageDurationMs(callCount == 0 ? 0 : totalDurationMs / (double) callCount)
                    .build();
        }
    }
}
