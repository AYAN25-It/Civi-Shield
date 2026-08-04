package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.PipelineType;
import com.civishield.backend.model.enums.Severity;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.Instant;

@Data
public class AlertRequest {

    @NotBlank(message = "Node id is required")
    private String nodeId;

    private String zoneId;

    private String sensorDataId;

    private PipelineType pipelineType;

    private Severity severity;

    private String message;

    private AlertStatus status;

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

    private Instant timestamp;
}
