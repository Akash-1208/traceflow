package com.traceflow.Traceflow.Service.dto;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
@Getter
@Setter
public class ChatRequestDTO {

    private String sessionId;
    private String message;
}
