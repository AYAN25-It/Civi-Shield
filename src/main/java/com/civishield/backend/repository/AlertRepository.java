package com.civishield.backend.repository;

import com.civishield.backend.model.Alert;
import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.PipelineType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AlertRepository extends MongoRepository<Alert, String> {
    Page<Alert> findByStatus(AlertStatus status, Pageable pageable);
    Page<Alert> findBySystemState(String systemState, Pageable pageable);
    Page<Alert> findBySystemStateAndStatus(String systemState, AlertStatus status, Pageable pageable);
    long countByStatus(AlertStatus status);
    long countByPipelineTypeAndStatusNot(PipelineType pipelineType, AlertStatus status);
    long countBySystemState(String systemState);
    long countBySystemStateAndTimestampGreaterThanEqual(String systemState, java.time.Instant timestamp);
    long countByTimestampGreaterThanEqual(java.time.Instant timestamp);
    List<Alert> findTop10ByOrderByTimestampDesc();
    java.util.Optional<Alert> findFirstByOrderByTimestampDesc();
    Page<Alert> findByZoneId(String zoneId, Pageable pageable);
    Page<Alert> findByNodeId(String nodeId, Pageable pageable);
}
