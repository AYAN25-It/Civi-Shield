package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.PipelineType;
import com.civishield.backend.model.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertResponse {
    private String id;
    private String nodeId;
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
