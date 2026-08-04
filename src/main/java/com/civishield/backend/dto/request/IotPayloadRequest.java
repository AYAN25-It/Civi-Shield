package com.civishield.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;

/** Payload posted by ESP8266/ESP32/NodeMCU WiFi modules to /api/iot/data. */
@Data
public class IotPayloadRequest {

    @NotBlank(message = "Node id is required")
    private String nodeId;

    private String gatewayId;

    private String zoneId;

    @NotNull
    private Double flowRate;

    private Double totalVolume;

    private Double pressure;

    private Boolean sound;

    private Double soundLevel;

    @NotNull
    private Double piezo;

    @NotNull
    private Double vibration;

    private Integer operationalHours;

    private Double riskScore;

    private String systemState;

    private Double latitude;

    private Double longitude;

    private Double batteryLevel;

    private Integer signalStrength;

    private Instant timestamp;
}
