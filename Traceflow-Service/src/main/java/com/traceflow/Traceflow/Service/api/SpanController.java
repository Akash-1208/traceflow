package com.traceflow.Traceflow.Service.api;

import com.traceflow.Traceflow.Service.dto.TraceDetailDTO;
import com.traceflow.Traceflow.Service.dto.TraceFilterRequest;
import com.traceflow.Traceflow.Service.dto.TraceSummaryDTO;
import com.traceflow.Traceflow.Service.service.TraceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class SpanController {

    private final TraceService traceService;

    @GetMapping("/traces")
    public ResponseEntity<List<TraceSummaryDTO>> getTraces(
            @RequestParam(required = false) String serviceName,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(required = false) String search
    ) {
        TraceFilterRequest filter = new TraceFilterRequest();
        filter.setServiceName(serviceName);
        filter.setStatus(status);
        filter.setFrom(from);
        filter.setTo(to);
        filter.setSearch(search);

        return ResponseEntity.ok(traceService.getFilteredTraces(filter));
    }

    @GetMapping("/traces/services")
    public ResponseEntity<List<String>> getServiceNames() {
        return ResponseEntity.ok(traceService.getServiceNames());
    }

    @GetMapping("/traces/{traceId}")
    public ResponseEntity<TraceDetailDTO> getTraceById(@PathVariable String traceId) {
        return ResponseEntity.ok(traceService.getTraceById(traceId));
    }
}