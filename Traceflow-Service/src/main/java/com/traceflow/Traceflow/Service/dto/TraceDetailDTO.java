package com.traceflow.Traceflow.Service.dto;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class TraceDetailDTO {

    private String traceId;
    private SpanNodeDTO rootNode;
    private int totalSpans;
}
