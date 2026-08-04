package com.civishield.backend.repository;

import com.civishield.backend.model.MaintenanceLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MaintenanceLogRepository extends MongoRepository<MaintenanceLog, String> {
    Page<MaintenanceLog> findByNodeId(String nodeId, Pageable pageable);
}
