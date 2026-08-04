package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.model.enums.PipelineType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NodeResponse {
    private String id;
    private String zoneId;
    private String gatewayId;
    private PipelineType pipelineType;
    private Double latitude;
    private Double longitude;
    private String firmwareVersion;
    private Double batteryLevel;
    private Integer signalStrength;
    private Double expectedFlowRate;
    private NodeStatus status;
    private Instant installationDate;
    private Instant lastSeen;
}
