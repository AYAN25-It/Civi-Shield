package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.NodeRequest;
import com.civishield.backend.dto.response.NodeResponse;
import com.civishield.backend.model.Node;
import com.civishield.backend.model.enums.NodeStatus;

import java.time.Instant;

public final class NodeMapper {

    private NodeMapper() {}

    public static Node toEntity(NodeRequest req) {
        return Node.builder()
                .id(req.getNodeId())
                .zoneId(req.getZoneId())
                .gatewayId(req.getGatewayId())
                .pipelineType(req.getPipelineType())
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .firmwareVersion(req.getFirmwareVersion())
                .batteryLevel(req.getBatteryLevel())
                .signalStrength(req.getSignalStrength())
                .expectedFlowRate(req.getExpectedFlowRate())
                .status(req.getStatus() != null ? req.getStatus() : NodeStatus.OFFLINE)
                .installationDate(req.getInstallationDate() != null ? req.getInstallationDate() : Instant.now())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }

    public static void updateEntity(Node node, NodeRequest req) {
        node.setZoneId(req.getZoneId());
        node.setGatewayId(req.getGatewayId());
        node.setPipelineType(req.getPipelineType());
        node.setLatitude(req.getLatitude());
        node.setLongitude(req.getLongitude());
        node.setFirmwareVersion(req.getFirmwareVersion());
        node.setBatteryLevel(req.getBatteryLevel());
        node.setSignalStrength(req.getSignalStrength());
        node.setExpectedFlowRate(req.getExpectedFlowRate());
        if (req.getStatus() != null) node.setStatus(req.getStatus());
        node.setUpdatedAt(Instant.now());
    }

    public static NodeResponse toResponse(Node node) {
        if (node == null) return null;
        return NodeResponse.builder()
                .id(node.getId())
                .zoneId(node.getZoneId())
                .gatewayId(node.getGatewayId())
                .pipelineType(node.getPipelineType())
                .latitude(node.getLatitude())
                .longitude(node.getLongitude())
                .firmwareVersion(node.getFirmwareVersion())
                .batteryLevel(node.getBatteryLevel())
                .signalStrength(node.getSignalStrength())
                .expectedFlowRate(node.getExpectedFlowRate())
                .status(node.getStatus())
                .installationDate(node.getInstallationDate())
                .lastSeen(node.getLastSeen())
                .build();
    }
}
