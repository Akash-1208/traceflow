package com.traceflow.Traceflow.Service.api;

import com.traceflow.Traceflow.Service.dto.TraceDetailDTO;
import com.traceflow.Traceflow.Service.dto.TraceSummaryDTO;
import com.traceflow.Traceflow.Service.service.TraceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SpanController {

    private final TraceService traceService;

    @GetMapping("/traces")
    public ResponseEntity<List<TraceSummaryDTO>> getTraces() {
        return ResponseEntity.ok(traceService.getTraces());
    }

    @GetMapping("/traces/{traceId}")
    public ResponseEntity<TraceDetailDTO> getTraceById(@PathVariable String traceId) {
        return ResponseEntity.ok(traceService.getTraceById(traceId));
    }
}