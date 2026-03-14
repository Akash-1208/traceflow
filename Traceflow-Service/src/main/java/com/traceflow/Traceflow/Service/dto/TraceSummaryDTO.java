package com.traceflow.Traceflow.Service.dto;


import lombok.*;

import java.time.Instant;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class TraceSummaryDTO {

    private String traceId;
    private String rootServiceName;
    private String status;
    private Long durationMs;
    private Instant timestamp;

}
