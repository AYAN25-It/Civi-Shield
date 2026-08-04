package com.civishield.backend.repository;

import com.civishield.backend.model.City;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CityRepository extends MongoRepository<City, String> {
}
