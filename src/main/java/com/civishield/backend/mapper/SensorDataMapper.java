package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.SensorDataRequest;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.model.enums.LeakStatus;

import java.time.Instant;

public final class SensorDataMapper {

    private SensorDataMapper() {}

    public static SensorData toEntity(SensorDataRequest req) {
        return SensorData.builder()
                .nodeId(req.getNodeId())
                .zoneId(req.getZoneId())
                .flowRate(req.getFlowRate())
                .pressure(req.getPressure())
                .soundLevel(req.getSoundLevel())
                .piezo(req.getPiezo())
                .vibration(req.getVibration())
                .operationalHours(req.getOperationalHours())
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .leakStatus(LeakStatus.NORMAL)
                .systemState("SAFE")
                .timestamp(req.getTimestamp() != null ? req.getTimestamp() : Instant.now())
                .build();
    }

    public static SensorDataResponse toResponse(SensorData data) {
        if (data == null) return null;
        return SensorDataResponse.builder()
                .id(data.getId())
                .nodeId(data.getNodeId())
                .zoneId(data.getZoneId())
                .flowRate(data.getFlowRate())
                .totalVolume(data.getTotalVolume())
                .pressure(data.getPressure())
                .sound(data.getSound())
                .soundLevel(data.getSoundLevel())
                .piezo(data.getPiezo())
                .vibration(data.getVibration())
                .operationalHours(data.getOperationalHours())
                .latitude(data.getLatitude())
                .longitude(data.getLongitude())
                .leakScore(data.getLeakScore())
                .riskScore(data.getRiskScore())
                .deviceRiskScore(data.getDeviceRiskScore())
                .prediction(data.getPrediction())
                .confidence(data.getConfidence())
                .systemHealth(data.getSystemHealth())
                .aiFallback(data.getAiFallback())
                .decisionSource(data.getDecisionSource())
                .fallbackReason(data.getFallbackReason())
                .abnormalSensorCount(data.getAbnormalSensorCount())
                .expectedFlowRate(data.getExpectedFlowRate())
                .flowDeviationPercent(data.getFlowDeviationPercent())
                .vibrationDelta(data.getVibrationDelta())
                .systemState(data.getSystemState())
                .leakStatus(data.getLeakStatus())
                .timestamp(data.getTimestamp())
                .build();
    }
}
