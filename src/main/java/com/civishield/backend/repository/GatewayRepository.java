package com.civishield.backend.repository;

import com.civishield.backend.model.Gateway;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GatewayRepository extends MongoRepository<Gateway, String> {
}
