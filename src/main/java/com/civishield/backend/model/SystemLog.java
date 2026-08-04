package com.civishield.backend.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "systemLogs")
public class SystemLog {

    @Id
    private String id;

    private String level;

    private String source;

    private String message;

    private Instant timestamp;
}
