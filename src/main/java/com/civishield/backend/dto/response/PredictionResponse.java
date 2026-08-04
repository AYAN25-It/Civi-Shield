package com.civishield.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PredictionResponse {
    private String id;
    private String nodeId;
    private String sensorDataId;
    private Integer prediction;
    private String predictionLabel;
    private Double probability;
    private Double riskScore;
    private Double confidence;
    private String systemState;
    private String source;
    private String fallbackReason;
    private Instant timestamp;
}
