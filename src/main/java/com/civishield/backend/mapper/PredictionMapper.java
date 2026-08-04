package com.civishield.backend.mapper;

import com.civishield.backend.dto.response.PredictionResponse;
import com.civishield.backend.model.Prediction;

public final class PredictionMapper {

    private PredictionMapper() {}

    public static PredictionResponse toResponse(Prediction prediction) {
        if (prediction == null) return null;
        return PredictionResponse.builder()
                .id(prediction.getId())
                .nodeId(prediction.getNodeId())
                .sensorDataId(prediction.getSensorDataId())
                .prediction(prediction.getPrediction())
                .predictionLabel(prediction.getPredictionLabel())
                .probability(prediction.getProbability())
                .riskScore(prediction.getRiskScore())
                .confidence(prediction.getConfidence())
                .systemState(prediction.getSystemState())
                .source(prediction.getSource())
                .fallbackReason(prediction.getFallbackReason())
                .timestamp(prediction.getTimestamp())
                .build();
    }
}
