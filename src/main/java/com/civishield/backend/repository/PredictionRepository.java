package com.civishield.backend.repository;

import com.civishield.backend.model.Prediction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PredictionRepository extends MongoRepository<Prediction, String> {
    List<Prediction> findByNodeIdOrderByTimestampDesc(String nodeId);
}
