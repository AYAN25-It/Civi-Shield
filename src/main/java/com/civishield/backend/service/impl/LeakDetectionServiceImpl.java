package com.civishield.backend.service.impl;

import com.civishield.backend.ai.AiClient;
import com.civishield.backend.ai.AiPredictionRequest;
import com.civishield.backend.ai.AiPredictionResult;
import com.civishield.backend.config.AppProperties;
import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.exception.AiServiceException;
import com.civishield.backend.mapper.AlertMapper;
import com.civishield.backend.model.Alert;
import com.civishield.backend.model.Node;
import com.civishield.backend.model.Prediction;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.model.SystemLog;
import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.LeakStatus;
import com.civishield.backend.model.enums.Severity;
import com.civishield.backend.repository.AlertRepository;
import com.civishield.backend.repository.NodeRepository;
import com.civishield.backend.repository.PredictionRepository;
import com.civishield.backend.repository.SensorDataRepository;
import com.civishield.backend.repository.SystemLogRepository;
import com.civishield.backend.service.LeakDetectionService;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class LeakDetectionServiceImpl implements LeakDetectionService {

    private static final String STATE_SAFE = "SAFE";
    private static final String STATE_CHECK = "CHECK";
    private static final String STATE_WARNING = "WARNING";
    private static final String STATE_CRITICAL = "CRITICAL";
    private static final String PREDICTION_LEAK = "LEAK";
    private static final String PREDICTION_NO_LEAK = "NO_LEAK";
    private static final String SOURCE_AI = "AI";
    private static final String SOURCE_THRESHOLD_FALLBACK = "THRESHOLD_FALLBACK";

    private final AiClient aiClient;
    private final AlertRepository alertRepository;
    private final PredictionRepository predictionRepository;
    private final NodeRepository nodeRepository;
    private final SensorDataRepository sensorDataRepository;
    private final SystemLogRepository systemLogRepository;
    private final BroadcastService broadcastService;
    private final AppProperties appProperties;

    @Override
    public SensorData analyze(SensorData sensorData) {
        if (sensorData.getId() == null || sensorData.getId().isBlank()) {
            sensorData.setId(new ObjectId().toHexString());
        }
        if (sensorData.getTimestamp() == null) {
            sensorData.setTimestamp(Instant.now());
        }

        Node node = nodeRepository.findById(sensorData.getNodeId()).orElse(null);
        List<SensorData> history = sensorDataRepository.findTop20ByNodeIdOrderByTimestampDesc(sensorData.getNodeId())
                .stream()
                .sorted(Comparator.comparing(SensorData::getTimestamp, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();

        ThresholdAssessment assessment = assessThresholds(sensorData, node, history);
        Decision decision = decide(sensorData, assessment);

        applyDecision(sensorData, assessment, decision);
        savePrediction(sensorData, decision);
        recordStateChange(sensorData, node, history.isEmpty() ? null : history.get(0));

        return sensorData;
    }

    private ThresholdAssessment assessThresholds(SensorData sensorData, Node node, List<SensorData> history) {
        double expectedFlow = resolveExpectedFlow(sensorData, node, history);
        double flowDeviation = expectedFlow > 0.0
                ? Math.abs(nullToZero(sensorData.getFlowRate()) - expectedFlow) / expectedFlow * 100.0
                : 0.0;
        SensorBand flowBand = bandFromFlowDeviation(flowDeviation, expectedFlow);

        double piezoPercent = normalizePiezo(sensorData.getPiezo());
        SensorBand piezoBand = bandFromPiezo(piezoPercent);

        SensorBand soundBand = bandFromSound(sensorData, history);

        double vibrationDelta = resolveVibrationDelta(sensorData, history.isEmpty() ? null : history.get(0));
        SensorBand vibrationBand = bandFromVibrationDelta(vibrationDelta);

        int abnormalCount = 0;
        for (SensorBand band : List.of(flowBand, piezoBand, soundBand, vibrationBand)) {
            if (band != SensorBand.SAFE) {
                abnormalCount++;
            }
        }

        double flowRisk = expectedFlow > 0.0 ? clamp(flowDeviation, 0.0, 100.0) : 0.0;
        double soundRisk = soundRisk(sensorData, history);
        double vibrationRisk = clamp(vibrationDelta * 100.0, 0.0, 100.0);
        double fallbackRisk = clamp(
                Math.max(
                        Math.max(flowRisk, piezoPercent),
                        Math.max(soundRisk, vibrationRisk)
                ),
                0.0,
                100.0
        );

        String fallbackState = fallbackState(flowBand, piezoBand, soundBand, vibrationBand, abnormalCount);

        return new ThresholdAssessment(
                round1(expectedFlow),
                round1(flowDeviation),
                round2(vibrationDelta),
                abnormalCount,
                round1(fallbackRisk),
                fallbackState
        );
    }

    private Decision decide(SensorData sensorData, ThresholdAssessment assessment) {
        if (!appProperties.getAiService().isEnabled()) {
            return fallbackDecision(assessment, "AI service disabled");
        }

        try {
            AiPredictionRequest aiRequest = AiPredictionRequest.builder()
                    .Pressure(nullToZero(sensorData.getPressure()))
                    .Flow_Rate(nullToZero(sensorData.getFlowRate()))
                    .Temperature(nullToZero(sensorData.getSoundLevel()))
                    .Vibration(nullToZero(sensorData.getVibration()))
                    .RPM(nullToZero(sensorData.getPiezo()))
                    .Operational_Hours(sensorData.getOperationalHours() != null ? sensorData.getOperationalHours() : 0)
                    .Latitude(sensorData.getLatitude() != null ? sensorData.getLatitude() : 0.0)
                    .Longitude(sensorData.getLongitude() != null ? sensorData.getLongitude() : 0.0)
                    .build();

            AiPredictionResult result = aiClient.predict(aiRequest);
            double riskScore = resolveAiRisk(result);
            String prediction = resolvePrediction(result, riskScore);
            double confidence = resolveConfidence(result, prediction, riskScore);
            String state = resolveFinalState(riskScore, assessment);

            return new Decision(
                    round1(riskScore),
                    prediction,
                    round3(confidence),
                    state,
                    SOURCE_AI,
                    false,
                    null,
                    result.getProbability()
            );
        } catch (AiServiceException ex) {
            log.warn("AI service unavailable, threshold fallback active for node {}: {}",
                    sensorData.getNodeId(), ex.getMessage());
            recordFallbackLog(sensorData.getNodeId(), ex.getMessage());
            return fallbackDecision(assessment, ex.getMessage());
        }
    }

    private Decision fallbackDecision(ThresholdAssessment assessment, String reason) {
        double risk = assessment.fallbackRisk();
        double warningStart = appProperties.getLeakDetection().getCheckMaxRisk() + 1.0;
        String prediction = risk >= warningStart || STATE_WARNING.equals(assessment.fallbackState())
                || STATE_CRITICAL.equals(assessment.fallbackState()) ? PREDICTION_LEAK : PREDICTION_NO_LEAK;
        double confidence = risk >= 50.0 ? risk / 100.0 : (100.0 - risk) / 100.0;
        return new Decision(
                round1(risk),
                prediction,
                round3(confidence),
                assessment.fallbackState(),
                SOURCE_THRESHOLD_FALLBACK,
                true,
                reason,
                risk / 100.0
        );
    }

    private void applyDecision(SensorData sensorData, ThresholdAssessment assessment, Decision decision) {
        sensorData.setRiskScore(decision.riskScore());
        sensorData.setLeakScore(round3(decision.riskScore() / 100.0));
        sensorData.setPrediction(decision.prediction());
        sensorData.setConfidence(decision.confidence());
        sensorData.setSystemState(decision.systemState());
        sensorData.setSystemHealth(round1(100.0 - decision.riskScore()));
        sensorData.setAiFallback(decision.aiFallback());
        sensorData.setDecisionSource(decision.source());
        sensorData.setFallbackReason(decision.fallbackReason());
        sensorData.setAbnormalSensorCount(assessment.abnormalSensorCount());
        sensorData.setExpectedFlowRate(assessment.expectedFlowRate());
        sensorData.setFlowDeviationPercent(assessment.flowDeviationPercent());
        sensorData.setVibrationDelta(assessment.vibrationDelta());
        sensorData.setLeakStatus(resolveLeakStatus(decision.systemState()));
    }

    private void savePrediction(SensorData sensorData, Decision decision) {
        Prediction prediction = Prediction.builder()
                .nodeId(sensorData.getNodeId())
                .sensorDataId(sensorData.getId())
                .prediction(PREDICTION_LEAK.equals(decision.prediction()) ? 1 : 0)
                .predictionLabel(decision.prediction())
                .probability(decision.probability())
                .riskScore(decision.riskScore())
                .confidence(decision.confidence())
                .systemState(decision.systemState())
                .source(decision.source())
                .fallbackReason(decision.fallbackReason())
                .timestamp(Instant.now())
                .build();
        predictionRepository.save(prediction);
    }

    private void recordStateChange(SensorData sensorData, Node node, SensorData previous) {
        String previousState = previous != null ? previous.getSystemState() : null;
        String currentState = normalizeState(sensorData.getSystemState());
        if (previousState != null && currentState.equals(normalizeState(previousState))) {
            return;
        }

        Alert alert = Alert.builder()
                .nodeId(sensorData.getNodeId())
                .zoneId(sensorData.getZoneId())
                .sensorDataId(sensorData.getId())
                .pipelineType(node != null ? node.getPipelineType() : null)
                .severity(severityForState(currentState))
                .message(buildStateMessage(sensorData, previousState, currentState))
                .status(STATE_SAFE.equals(currentState) ? AlertStatus.RESOLVED : AlertStatus.OPEN)
                .leakScore(sensorData.getLeakScore())
                .flowRate(sensorData.getFlowRate())
                .totalVolume(sensorData.getTotalVolume())
                .piezo(sensorData.getPiezo())
                .sound(sensorData.getSound())
                .soundLevel(sensorData.getSoundLevel())
                .vibration(sensorData.getVibration())
                .riskScore(sensorData.getRiskScore())
                .prediction(sensorData.getPrediction())
                .confidence(sensorData.getConfidence())
                .systemState(currentState)
                .systemHealth(sensorData.getSystemHealth())
                .aiFallback(sensorData.getAiFallback())
                .decisionSource(sensorData.getDecisionSource())
                .timestamp(sensorData.getTimestamp())
                .build();

        Alert saved = alertRepository.save(alert);
        log.info("State transition alert generated for node {}: {} -> {}",
                sensorData.getNodeId(), previousState != null ? previousState : "INITIAL", currentState);
        AlertResponse alertResponse = AlertMapper.toResponse(saved);
        broadcastService.broadcastAlert(alertResponse);
    }

    private String buildStateMessage(SensorData sensorData, String previousState, String currentState) {
        String from = previousState == null ? "INITIAL" : normalizeState(previousState);
        return String.format(Locale.ROOT,
                "System state changed from %s to %s for node %s (AI risk: %.1f, prediction: %s)",
                from,
                currentState,
                sensorData.getNodeId(),
                sensorData.getRiskScore() != null ? sensorData.getRiskScore() : 0.0,
                sensorData.getPrediction() != null ? sensorData.getPrediction() : PREDICTION_NO_LEAK);
    }

    private void recordFallbackLog(String nodeId, String reason) {
        systemLogRepository.save(SystemLog.builder()
                .level("WARN")
                .source("AI_FALLBACK")
                .message("AI service unavailable for node " + nodeId + ". Threshold fallback used. Reason: " + reason)
                .timestamp(Instant.now())
                .build());
    }

    private double resolveExpectedFlow(SensorData sensorData, Node node, List<SensorData> history) {
        if (node != null && node.getExpectedFlowRate() != null && node.getExpectedFlowRate() > 0.0) {
            return node.getExpectedFlowRate();
        }

        double average = history.stream()
                .map(SensorData::getFlowRate)
                .filter(value -> value != null && value > 0.0)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0.0);

        if (average > 0.0) {
            return average;
        }

        return sensorData.getFlowRate() != null && sensorData.getFlowRate() > 0.0 ? sensorData.getFlowRate() : 0.0;
    }

    private SensorBand bandFromFlowDeviation(double deviation, double expectedFlow) {
        var config = appProperties.getLeakDetection();
        if (expectedFlow <= 0.0 || deviation <= config.getFlowCheckDeviationPercent()) return SensorBand.SAFE;
        if (deviation <= config.getFlowWarningDeviationPercent()) return SensorBand.CHECK;
        if (deviation <= config.getFlowCriticalDeviationPercent()) return SensorBand.WARNING;
        return SensorBand.CRITICAL;
    }

    private SensorBand bandFromPiezo(double piezoPercent) {
        var config = appProperties.getLeakDetection();
        if (piezoPercent <= config.getPiezoSafeMax()) return SensorBand.SAFE;
        if (piezoPercent <= config.getPiezoCheckMax()) return SensorBand.CHECK;
        if (piezoPercent <= config.getPiezoWarningMax()) return SensorBand.WARNING;
        return SensorBand.CRITICAL;
    }

    private SensorBand bandFromSound(SensorData sensorData, List<SensorData> history) {
        int highCount = isSoundHigh(sensorData) ? 1 : 0;
        int sampleCount = 1;
        int historyLimit = Math.max(0, appProperties.getLeakDetection().getSoundSampleSize() - 1);
        for (SensorData item : history.stream().limit(historyLimit).toList()) {
            if (isSoundHigh(item)) {
                highCount++;
            }
            sampleCount++;
        }

        double ratio = sampleCount == 0 ? 0.0 : (double) highCount / sampleCount;
        var config = appProperties.getLeakDetection();
        if (ratio >= config.getSoundContinuousRatio() && isSoundHigh(sensorData)) return SensorBand.CRITICAL;
        if (ratio >= config.getSoundFrequentRatio()) return SensorBand.WARNING;
        if (ratio >= config.getSoundPulseRatio()) return SensorBand.CHECK;
        return SensorBand.SAFE;
    }

    private double soundRisk(SensorData sensorData, List<SensorData> history) {
        int highCount = isSoundHigh(sensorData) ? 1 : 0;
        int sampleCount = 1;
        int historyLimit = Math.max(0, appProperties.getLeakDetection().getSoundSampleSize() - 1);
        for (SensorData item : history.stream().limit(historyLimit).toList()) {
            if (isSoundHigh(item)) {
                highCount++;
            }
            sampleCount++;
        }
        return sampleCount == 0 ? 0.0 : clamp((double) highCount / sampleCount * 100.0, 0.0, 100.0);
    }

    private boolean isSoundHigh(SensorData data) {
        return data != null && (Boolean.TRUE.equals(data.getSound()) || nullToZero(data.getSoundLevel()) > 0.5);
    }

    private double resolveVibrationDelta(SensorData sensorData, SensorData previous) {
        double current = nullToZero(sensorData.getVibration());
        if (previous != null && previous.getVibration() != null && Math.abs(previous.getVibration()) > 0.0) {
            return Math.abs(current - previous.getVibration());
        }
        return current > 2.0 ? Math.abs(current - 9.8) : Math.abs(current);
    }

    private SensorBand bandFromVibrationDelta(double delta) {
        var config = appProperties.getLeakDetection();
        if (delta < config.getVibrationSafeMax()) return SensorBand.SAFE;
        if (delta <= config.getVibrationCheckMax()) return SensorBand.CHECK;
        if (delta <= config.getVibrationWarningMax()) return SensorBand.WARNING;
        return SensorBand.CRITICAL;
    }

    private String fallbackState(SensorBand flowBand, SensorBand piezoBand, SensorBand soundBand,
                                 SensorBand vibrationBand, int abnormalCount) {
        List<SensorBand> bands = List.of(flowBand, piezoBand, soundBand, vibrationBand);
        if (abnormalCount >= 3 || bands.contains(SensorBand.CRITICAL)) return STATE_CRITICAL;
        if (abnormalCount >= 2 || bands.contains(SensorBand.WARNING)) return STATE_WARNING;
        if (abnormalCount == 1 || bands.contains(SensorBand.CHECK)) return STATE_CHECK;
        return STATE_SAFE;
    }

    private String resolveFinalState(double aiRisk, ThresholdAssessment assessment) {
        var config = appProperties.getLeakDetection();
        if (assessment.abnormalSensorCount() >= 3 || aiRisk > config.getWarningMaxRisk()) return STATE_CRITICAL;
        if (aiRisk > config.getCheckMaxRisk()) return STATE_WARNING;
        if (assessment.abnormalSensorCount() == 1) return STATE_CHECK;
        if (aiRisk > config.getSafeMaxRisk()) return STATE_CHECK;
        return assessment.abnormalSensorCount() == 0 ? STATE_SAFE : STATE_CHECK;
    }

    private double resolveAiRisk(AiPredictionResult result) {
        if (result.getRiskScore() != null) {
            return clamp(result.getRiskScore(), 0.0, 100.0);
        }
        if (result.getProbability() != null) {
            return clamp(result.getProbability() <= 1.0 ? result.getProbability() * 100.0 : result.getProbability(), 0.0, 100.0);
        }
        throw new AiServiceException("AI service response did not include riskScore or probability");
    }

    private String resolvePrediction(AiPredictionResult result, double riskScore) {
        String raw = result.getPrediction();
        if (raw == null || raw.isBlank()) {
            return riskScore > appProperties.getLeakDetection().getCheckMaxRisk() ? PREDICTION_LEAK : PREDICTION_NO_LEAK;
        }

        String normalized = raw.trim().toUpperCase(Locale.ROOT).replace(" ", "_").replace("-", "_");
        if ("1".equals(normalized) || "TRUE".equals(normalized) || "LEAK".equals(normalized)) return PREDICTION_LEAK;
        if ("0".equals(normalized) || "FALSE".equals(normalized) || "NO_LEAK".equals(normalized) || "SAFE".equals(normalized)) {
            return PREDICTION_NO_LEAK;
        }
        return normalized;
    }

    private double resolveConfidence(AiPredictionResult result, String prediction, double riskScore) {
        if (result.getConfidence() != null) {
            return clamp(result.getConfidence(), 0.0, 1.0);
        }
        if (result.getProbability() != null) {
            double probability = result.getProbability() <= 1.0 ? result.getProbability() : result.getProbability() / 100.0;
            return PREDICTION_LEAK.equals(prediction) ? probability : 1.0 - probability;
        }
        return PREDICTION_LEAK.equals(prediction) ? riskScore / 100.0 : (100.0 - riskScore) / 100.0;
    }

    private LeakStatus resolveLeakStatus(String state) {
        String normalized = normalizeState(state);
        if (STATE_CRITICAL.equals(normalized)) return LeakStatus.CONFIRMED_LEAK;
        if (STATE_WARNING.equals(normalized) || STATE_CHECK.equals(normalized)) return LeakStatus.SUSPECTED;
        return LeakStatus.NORMAL;
    }

    private Severity severityForState(String state) {
        return switch (normalizeState(state)) {
            case STATE_CRITICAL -> Severity.CRITICAL;
            case STATE_WARNING -> Severity.HIGH;
            case STATE_CHECK -> Severity.MEDIUM;
            default -> Severity.LOW;
        };
    }

    private String normalizeState(String state) {
        if (state == null || state.isBlank()) return STATE_SAFE;
        String normalized = state.trim().toUpperCase(Locale.ROOT);
        if (normalized.contains(STATE_CRITICAL) || normalized.contains("DANGER")) return STATE_CRITICAL;
        if (normalized.contains(STATE_WARNING) || normalized.contains("WARN")) return STATE_WARNING;
        if (normalized.contains(STATE_CHECK) || normalized.contains("SUSPECT")) return STATE_CHECK;
        return STATE_SAFE;
    }

    private double normalizePiezo(Double piezo) {
        double value = nullToZero(piezo);
        if (value > 100.0) {
            return clamp(value / appProperties.getLeakDetection().getPiezoRawMax() * 100.0, 0.0, 100.0);
        }
        return clamp(value, 0.0, 100.0);
    }

    private double nullToZero(Double value) {
        return value == null ? 0.0 : value;
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private double round3(double value) {
        return Math.round(value * 1000.0) / 1000.0;
    }

    private enum SensorBand {
        SAFE,
        CHECK,
        WARNING,
        CRITICAL
    }

    private record ThresholdAssessment(
            double expectedFlowRate,
            double flowDeviationPercent,
            double vibrationDelta,
            int abnormalSensorCount,
            double fallbackRisk,
            String fallbackState
    ) {
    }

    private record Decision(
            double riskScore,
            String prediction,
            double confidence,
            String systemState,
            String source,
            boolean aiFallback,
            String fallbackReason,
            Double probability
    ) {
    }
}
