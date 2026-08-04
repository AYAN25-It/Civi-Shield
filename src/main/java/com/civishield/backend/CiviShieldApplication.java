package com.civishield.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * CIVI-SHIELD Backend Application
 * Smart Water Leakage Detection System Using IoT and AI.
 *
 * Entry point for the Spring Boot application. Enables Mongo repositories,
 * async processing (for AI calls / websocket broadcasts) and scheduling
 * (for node health checks).
 */
@SpringBootApplication
@EnableMongoRepositories(basePackages = "com.civishield.backend.repository")
@EnableAsync
@EnableScheduling
public class CiviShieldApplication {

    public static void main(String[] args) {
        SpringApplication.run(CiviShieldApplication.class, args);
    }
}
