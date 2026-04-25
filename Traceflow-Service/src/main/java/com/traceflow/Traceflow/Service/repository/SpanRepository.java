package com.traceflow.Traceflow.Service.repository;

import com.traceflow.Traceflow.Service.model.Span;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface SpanRepository extends JpaRepository<Span, Long> {

    List<Span> findByTraceId(String traceId);

    // Returns all spans — we filter at service level (grouping by traceId needs all spans)
    @Query(value = "SELECT * FROM spans s WHERE " +
            "(:serviceName IS NULL OR s.service_name = :serviceName) AND " +
            "(:status IS NULL OR s.status = :status) AND " +
            "(CAST(:from AS TIMESTAMPTZ) IS NULL OR s.start_time >= CAST(:from AS TIMESTAMPTZ)) AND " +
            "(CAST(:to AS TIMESTAMPTZ) IS NULL OR s.start_time <= CAST(:to AS TIMESTAMPTZ))",
            nativeQuery = true)
    List<Span> findByFilters(
            @Param("serviceName") String serviceName,
            @Param("status") String status,
            @Param("from") Instant from,
            @Param("to") Instant to
    );

    // For search bar — match traceId or serviceName
    @Query("SELECT s FROM Span s WHERE " +
            "LOWER(s.traceId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(s.serviceName) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Span> searchSpans(@Param("query") String query);

    // For service name dropdown
    @Query("SELECT DISTINCT s.serviceName FROM Span s WHERE s.serviceName IS NOT NULL")
    List<String> findDistinctServiceNames();
}