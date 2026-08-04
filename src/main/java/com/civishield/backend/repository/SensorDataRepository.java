package com.civishield.backend.repository;

import com.civishield.backend.model.SensorData;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SensorDataRepository extends MongoRepository<SensorData, String> {
    Page<SensorData> findByNodeIdOrderByTimestampDesc(String nodeId, Pageable pageable);
    Page<SensorData> findByZoneIdOrderByTimestampDesc(String zoneId, Pageable pageable);
    Optional<SensorData> findFirstByNodeIdOrderByTimestampDesc(String nodeId);
    List<SensorData> findTop20ByNodeIdOrderByTimestampDesc(String nodeId);
    List<SensorData> findTop20ByNodeIdAndFlowRateGreaterThanOrderByTimestampDesc(String nodeId, Double flowRate);
    List<SensorData> findTop50ByOrderByTimestampDesc();
    Optional<SensorData> findFirstByOrderByTimestampDesc();
}
