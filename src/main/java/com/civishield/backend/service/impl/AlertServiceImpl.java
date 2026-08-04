package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.AlertRequest;
import com.civishield.backend.dto.request.AlertUpdateRequest;
import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.AlertMapper;
import com.civishield.backend.model.Alert;
import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.Severity;
import com.civishield.backend.repository.AlertRepository;
import com.civishield.backend.service.AlertService;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertServiceImpl implements AlertService {

    private final AlertRepository alertRepository;
    private final BroadcastService broadcastService;

    @Override
    public PageResponse<AlertResponse> getAll(AlertStatus status, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "timestamp"));
        var result = status != null
                ? alertRepository.findByStatus(status, pageable)
                : alertRepository.findAll(pageable);
        return PageResponse.from(result.map(AlertMapper::toResponse));
    }

    @Override
    public PageResponse<AlertResponse> getHistory(String systemState, AlertStatus status, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "timestamp"));
        var normalizedState = normalizeState(systemState);
        var result = normalizedState != null && status != null
                ? alertRepository.findBySystemStateAndStatus(normalizedState, status, pageable)
                : normalizedState != null
                ? alertRepository.findBySystemState(normalizedState, pageable)
                : status != null
                ? alertRepository.findByStatus(status, pageable)
                : alertRepository.findAll(pageable);
        return PageResponse.from(result.map(AlertMapper::toResponse));
    }

    @Override
    public AlertResponse getLatest() {
        return alertRepository.findFirstByOrderByTimestampDesc()
                .map(AlertMapper::toResponse)
                .orElse(null);
    }

    @Override
    public AlertResponse create(AlertRequest request) {
        Alert alert = Alert.builder()
                .nodeId(request.getNodeId())
                .zoneId(request.getZoneId())
                .sensorDataId(request.getSensorDataId())
                .pipelineType(request.getPipelineType())
                .severity(request.getSeverity() != null ? request.getSeverity() : severityForState(request.getSystemState(), request.getRiskScore()))
                .message(request.getMessage() != null && !request.getMessage().isBlank()
                        ? request.getMessage()
                        : "Manual alert recorded for node " + request.getNodeId())
                .status(request.getStatus() != null ? request.getStatus() : AlertStatus.OPEN)
                .leakScore(request.getRiskScore() != null ? request.getRiskScore() / 100.0 : null)
                .flowRate(request.getFlowRate())
                .totalVolume(request.getTotalVolume())
                .piezo(request.getPiezo())
                .sound(request.getSound())
                .soundLevel(request.getSoundLevel())
                .vibration(request.getVibration())
                .riskScore(request.getRiskScore())
                .prediction(request.getPrediction())
                .confidence(request.getConfidence())
                .systemState(normalizeState(request.getSystemState()))
                .systemHealth(request.getSystemHealth())
                .aiFallback(request.getAiFallback())
                .decisionSource(request.getDecisionSource())
                .timestamp(request.getTimestamp() != null ? request.getTimestamp() : Instant.now())
                .build();
        Alert saved = alertRepository.save(alert);
        AlertResponse response = AlertMapper.toResponse(saved);
        broadcastService.broadcastAlert(response);
        return response;
    }

    @Override
    public AlertResponse update(String id, AlertUpdateRequest request) {
        Alert alert = findAlertOrThrow(id);
        alert.setStatus(request.getStatus());
        if (request.getStatus() == AlertStatus.RESOLVED) {
            alert.setResolvedAt(Instant.now());
        }
        Alert saved = alertRepository.save(alert);
        AlertResponse response = AlertMapper.toResponse(saved);
        broadcastService.broadcastAlert(response);
        return response;
    }

    @Override
    public AlertResponse resolve(String id, String resolvedBy) {
        Alert alert = findAlertOrThrow(id);
        alert.setStatus(AlertStatus.RESOLVED);
        alert.setResolvedBy(resolvedBy);
        alert.setResolvedAt(Instant.now());
        Alert saved = alertRepository.save(alert);
        log.info("Alert {} resolved by {}", id, resolvedBy);
        AlertResponse response = AlertMapper.toResponse(saved);
        broadcastService.broadcastAlert(response);
        return response;
    }

    @Override
    public AlertResponse getById(String id) {
        return AlertMapper.toResponse(findAlertOrThrow(id));
    }

    private Alert findAlertOrThrow(String id) {
        return alertRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Alert", id));
    }

    private String normalizeState(String state) {
        if (state == null || state.isBlank()) return null;
        String normalized = state.trim().toUpperCase(Locale.ROOT);
        if (normalized.contains("CRITICAL") || normalized.contains("DANGER")) return "CRITICAL";
        if (normalized.contains("WARNING") || normalized.contains("WARN")) return "WARNING";
        if (normalized.contains("CHECK") || normalized.contains("SUSPECT")) return "CHECK";
        if (normalized.contains("SAFE") || normalized.contains("NORMAL")) return "SAFE";
        return normalized;
    }

    private Severity severityForState(String systemState, Double riskScore) {
        String state = normalizeState(systemState);
        if ("CRITICAL".equals(state) || (riskScore != null && riskScore > 80.0)) return Severity.CRITICAL;
        if ("WARNING".equals(state) || (riskScore != null && riskScore >= 61.0)) return Severity.HIGH;
        if ("CHECK".equals(state) || (riskScore != null && riskScore >= 31.0)) return Severity.MEDIUM;
        return Severity.LOW;
    }
}
