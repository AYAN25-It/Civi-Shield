package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.GatewayRequest;
import com.civishield.backend.dto.response.GatewayResponse;
import com.civishield.backend.model.Gateway;
import com.civishield.backend.model.enums.GatewayStatus;

import java.time.Instant;
import java.util.List;

public final class GatewayMapper {

    private GatewayMapper() {}

    public static Gateway toEntity(GatewayRequest req) {
        return Gateway.builder()
                .gatewayName(req.getGatewayName())
                .location(req.getLocation())
                .ipAddress(req.getIpAddress())
                .status(req.getStatus() != null ? req.getStatus() : GatewayStatus.OFFLINE)
                .connectedNodes(List.of())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }

    public static void updateEntity(Gateway gateway, GatewayRequest req) {
        gateway.setGatewayName(req.getGatewayName());
        gateway.setLocation(req.getLocation());
        gateway.setIpAddress(req.getIpAddress());
        if (req.getStatus() != null) gateway.setStatus(req.getStatus());
        gateway.setUpdatedAt(Instant.now());
    }

    public static GatewayResponse toResponse(Gateway gateway) {
        if (gateway == null) return null;
        return GatewayResponse.builder()
                .id(gateway.getId())
                .gatewayName(gateway.getGatewayName())
                .location(gateway.getLocation())
                .ipAddress(gateway.getIpAddress())
                .status(gateway.getStatus())
                .connectedNodes(gateway.getConnectedNodes())
                .lastHeartbeat(gateway.getLastHeartbeat())
                .createdAt(gateway.getCreatedAt())
                .updatedAt(gateway.getUpdatedAt())
                .build();
    }
}
