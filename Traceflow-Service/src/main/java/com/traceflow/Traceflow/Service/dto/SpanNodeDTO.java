package com.traceflow.Traceflow.Service.dto;

import lombok.*;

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
    private Long durationMs;
    private String status;
    private String errorMessage;
    private List<SpanNodeDTO> children;
}