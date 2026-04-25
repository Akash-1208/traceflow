package com.traceflow.Traceflow.Service.dto;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class ServiceDependencyDTO {

    private String callerService;
    private String calleeService;
    private long callCount;
    private long errorCount;
    private double averageDurationMs;
}
