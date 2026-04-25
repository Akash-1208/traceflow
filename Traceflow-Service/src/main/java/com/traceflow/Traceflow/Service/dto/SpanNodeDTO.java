package com.traceflow.Traceflow.Service.dto;

import lombok.*;

import java.time.Instant;
import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class SpanNodeDTO {

    private String spanId;
    private String parentSpanId;
    private String serviceName;
    private String operationName;
    private Instant startTime;
    private Instant endTime;
    private Long durationMs;
    private String status;
    private String errorMessage;
    private List<SpanNodeDTO> children;
}
