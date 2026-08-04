package com.civishield.backend.config;

import com.civishield.backend.model.User;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.mongodb.core.index.IndexOperations;

/** Ensures critical Mongo indexes exist on startup (in addition to @Indexed annotations). */
@Slf4j
@Configuration
@RequiredArgsConstructor
public class MongoIndexConfig {

    private final MongoTemplate mongoTemplate;

    @PostConstruct
    public void initIndexes() {
        try {
            IndexOperations userIndexOps = mongoTemplate.indexOps(User.class);
            userIndexOps.ensureIndex(new Index().on("email", org.springframework.data.domain.Sort.Direction.ASC).unique());
            log.info("MongoDB indexes verified/created successfully");
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("IndexOptionsConflict")) {
                log.info("MongoDB email index already exists with a compatible definition");
            } else {
                log.warn("Could not verify indexes at startup: {}", e.getMessage());
            }
        }
    }
}
