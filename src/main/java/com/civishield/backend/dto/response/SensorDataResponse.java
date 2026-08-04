package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.LeakStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SensorDataResponse {
    private String id;
    private String nodeId;
    private String zoneId;
    private Double flowRate;
    private Double totalVolume;
    private Double pressure;
    private Boolean sound;
    private Double soundLevel;
    private Double piezo;
    private Double vibration;
    private Integer operationalHours;
    private Double latitude;
    private Double longitude;
    private Double leakScore;
    private Double riskScore;
    private Double deviceRiskScore;
    private String prediction;
    private Double confidence;
    private Double systemHealth;
    private Boolean aiFallback;
    private String decisionSource;
    private String fallbackReason;
    private Integer abnormalSensorCount;
    private Double expectedFlowRate;
    private Double flowDeviationPercent;
    private Double vibrationDelta;
    private String systemState;
    private LeakStatus leakStatus;
    private Instant timestamp;
}
