package com.civishield.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;

@Data
public class SensorDataRequest {

    @NotBlank(message = "Node id is required")
    private String nodeId;

    private String zoneId;

    /**
     * Water flow from YF-S201 (L/min)
     */
    @NotNull
    private Double flowRate;

    /**
     * Pressure sensor / pressure switch
     */
    @NotNull
    private Double pressure;

    /**
     * Leak sound from KY-037
     */
    @NotNull
    private Double soundLevel;

    /**
     * Piezo disc sensor value
     */
    @NotNull
    private Double piezo;

    /**
     * ADXL345 vibration sensor value
     */
    @NotNull
    private Double vibration;

    /**
     * Operating hours of the pipeline
     */
    @NotNull
    private Integer operationalHours;

    /**
     * Installation latitude
     */
    @NotNull
    private Double latitude;

    /**
     * Installation longitude
     */
    @NotNull
    private Double longitude;

    private Instant timestamp;
}