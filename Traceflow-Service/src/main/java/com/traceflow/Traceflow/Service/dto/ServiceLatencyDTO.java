package com.traceflow.Traceflow.Service.dto;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class ServiceLatencyDTO {

    private String serviceName;
    private long sampleCount;
    private double averageLatencyMs;
    private long p50LatencyMs;
    private long p95LatencyMs;
    private long p99LatencyMs;
}
