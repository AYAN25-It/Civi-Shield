package com.civishield.backend.model;

import com.civishield.backend.model.enums.LeakStatus;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.TimeSeries;
import org.springframework.data.mongodb.core.timeseries.Granularity;

import java.time.Instant;

/**
 * Water sensor time-series data.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TimeSeries(
        collection = "sensorData",
        timeField = "timestamp",
        metaField = "nodeId",
        granularity = Granularity.SECONDS
)
@CompoundIndex(name = "node_time_idx", def = "{'nodeId': 1, 'timestamp': -1}")
public class SensorData {

    @Id
    private String id;

    @Indexed
    private String nodeId;

    @Indexed
    private String zoneId;

    /**
     * Water flow from YF-S201 (L/min)
     */
    private Double flowRate;

    /**
     * Total volume measured by YF-S201 (L)
     */
    private Double totalVolume;

    /**
     * Pressure sensor / pressure switch
     */
    private Double pressure;

    /**
     * Digital sound event from KY-037
     */
    private Boolean sound;

    /**
     * Leak sound level from KY-037
     */
    private Double soundLevel;

    /**
     * Piezo disc sensor value
     */
    private Double piezo;

    /**
     * ADXL345 vibration sensor value
     */
    private Double vibration;

    /**
     * Operating hours of the pipeline
     */
    private Integer operationalHours;

    /**
     * Installation latitude
     */
    private Double latitude;

    /**
     * Installation longitude
     */
    private Double longitude;

    /**
     * AI leak probability (0.0 - 1.0)
     */
    private Double leakScore;

    /**
     * Final AI/decision-engine risk score (0 - 100).
     */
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

    /**
     * Final system state, for example SAFE, CHECK, WARNING, or CRITICAL.
     */
    private String systemState;

    /**
     * Leak status
     */
    private LeakStatus leakStatus;

    /**
     * Reading timestamp
     */
    private Instant timestamp;
}
