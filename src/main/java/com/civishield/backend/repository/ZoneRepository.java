package com.civishield.backend.repository;

import com.civishield.backend.model.Zone;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ZoneRepository extends MongoRepository<Zone, String> {
    List<Zone> findByCityId(String cityId);
}
