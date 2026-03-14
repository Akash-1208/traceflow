package com.traceflow.Traceflow.Service.repository;

import com.traceflow.Traceflow.Service.model.Span;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface SpanRepository extends JpaRepository<Span,Long> {

    List<Span> findByTraceId(String traceId);
}
