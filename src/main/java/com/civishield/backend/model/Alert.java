package com.civishield.backend.model;

import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.PipelineType;
import com.civishield.backend.model.enums.Severity;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "alerts")
public class Alert {

    @Id
    private String id;

    @Indexed
    private String nodeId;

    @Indexed
    private String zoneId;

    private String sensorDataId;

    private PipelineType pipelineType;

    private Severity severity;

    private String message;

    private AlertStatus status;

    private Double leakScore;

    private Double flowRate;

    private Double totalVolume;

    private Double piezo;

    private Boolean sound;

    private Double soundLevel;

    private Double vibration;

    private Double riskScore;

    private String prediction;

    private Double confidence;

    private String systemState;

    private Double systemHealth;

    private Boolean aiFallback;

    private String decisionSource;

    private String resolvedBy;

    private Instant resolvedAt;

    private Instant timestamp;
}
