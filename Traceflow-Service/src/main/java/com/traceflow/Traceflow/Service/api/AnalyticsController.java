package com.traceflow.Traceflow.Service.api;

import com.traceflow.Traceflow.Service.dto.*;
import com.traceflow.Traceflow.Service.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/error-rate")
    public ResponseEntity<ServiceErrorRateDTO> getErrorRate(
            @RequestParam String serviceName,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getErrorRate(serviceName, from, to));
    }

    @GetMapping("/latency")
    public ResponseEntity<ServiceLatencyDTO> getAverageLatency(
            @RequestParam String serviceName,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getAverageLatency(serviceName, from, to));
    }

    @GetMapping("/failing-services")
    public ResponseEntity<List<FailingServiceDTO>> getFailingServices(
            @RequestParam(defaultValue = "5") double thresholdPercent,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getFailingServices(thresholdPercent, from, to));
    }

    @GetMapping("/trace-summary")
    public ResponseEntity<List<TraceSummaryDTO>> getTraceSummary(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getTraceSummary(status, from, to));
    }

    @GetMapping("/slow-traces")
    public ResponseEntity<List<TraceSummaryDTO>> getSlowTraces(
            @RequestParam(defaultValue = "1000") long thresholdMs,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getSlowTraces(thresholdMs, from, to));
    }

    @GetMapping("/dependency-map")
    public ResponseEntity<List<ServiceDependencyDTO>> getServiceDependencyMap(
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return ResponseEntity.ok(analyticsService.getServiceDependencyMap(from, to));
    }
}
