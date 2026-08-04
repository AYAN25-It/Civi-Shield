package com.civishield.backend.model;

import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.model.enums.PipelineType;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/** Represents a physical IoT sensor node deployed on a pipeline. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "nodes")
public class Node {

    @Id
    private String id;

    @Indexed
    private String zoneId;

    @Indexed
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

    private Instant createdAt;

    private Instant updatedAt;
}
