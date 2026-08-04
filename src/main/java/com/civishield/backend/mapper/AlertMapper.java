package com.civishield.backend.mapper;

import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.model.Alert;

public final class AlertMapper {

    private AlertMapper() {}

    public static AlertResponse toResponse(Alert alert) {
        if (alert == null) return null;
        return AlertResponse.builder()
                .id(alert.getId())
                .nodeId(alert.getNodeId())
                .zoneId(alert.getZoneId())
                .sensorDataId(alert.getSensorDataId())
                .pipelineType(alert.getPipelineType())
                .severity(alert.getSeverity())
                .message(alert.getMessage())
                .status(alert.getStatus())
                .leakScore(alert.getLeakScore())
                .flowRate(alert.getFlowRate())
                .totalVolume(alert.getTotalVolume())
                .piezo(alert.getPiezo())
                .sound(alert.getSound())
                .soundLevel(alert.getSoundLevel())
                .vibration(alert.getVibration())
                .riskScore(alert.getRiskScore())
                .prediction(alert.getPrediction())
                .confidence(alert.getConfidence())
                .systemState(alert.getSystemState())
                .systemHealth(alert.getSystemHealth())
                .aiFallback(alert.getAiFallback())
                .decisionSource(alert.getDecisionSource())
                .resolvedBy(alert.getResolvedBy())
                .resolvedAt(alert.getResolvedAt())
                .timestamp(alert.getTimestamp())
                .build();
    }
}
