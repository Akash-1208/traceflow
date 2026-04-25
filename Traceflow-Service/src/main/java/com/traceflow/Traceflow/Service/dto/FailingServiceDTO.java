package com.traceflow.Traceflow.Service.dto;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class FailingServiceDTO {

    private String serviceName;
    private long totalSpans;
    private long errorSpans;
    private double errorRatePercent;
    private double thresholdPercent;
}
