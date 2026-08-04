package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.model.enums.PipelineType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;

@Data
public class NodeRequest {

    private String nodeId;

    @NotBlank(message = "Zone id is required")
    private String zoneId;

    @NotBlank(message = "Gateway id is required")
    private String gatewayId;

    @NotNull(message = "Pipeline type is required")
    private PipelineType pipelineType;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private String firmwareVersion;

    private Double batteryLevel;

    private Integer signalStrength;

    private Double expectedFlowRate;

    private NodeStatus status;

    private Instant installationDate;
}
