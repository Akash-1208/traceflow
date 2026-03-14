package com.traceflow.Traceflow.Service.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Builder
@Table(name = "spans")
public class Span {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String traceId;
    @Column(nullable = false)
    private String spanId;
    private String parentSpanId;
    private String serviceName;
    private String operationName;
    @Column(columnDefinition = "TIMESTAMPTZ")
    private Instant startTime;
    @Column(columnDefinition = "TIMESTAMPTZ")
    private Instant endTime;
    private Long durationMs;
    private String status;
    @Column(columnDefinition = "TEXT")
    private String errorMessage;
    private String attributes;
    @CreationTimestamp
    private Instant createdAt;
    @Column
    private String spanKind;
}
