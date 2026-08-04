package com.civishield.backend.repository;

import com.civishield.backend.model.SystemLog;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SystemLogRepository extends MongoRepository<SystemLog, String> {
}
