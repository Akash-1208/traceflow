package com.traceflow.Traceflow.Service.dto;


import lombok.Data;
import java.time.Instant;

@Data
public class TraceFilterRequest {
    private String serviceName;
    private String status;
    private Instant from;
    private Instant to;
    private String search; // for trace ID or service name search
}