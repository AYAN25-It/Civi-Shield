package com.civishield.backend.service.impl;

import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.dto.response.DashboardSummaryResponse;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.mapper.AlertMapper;
import com.civishield.backend.mapper.SensorDataMapper;
import com.civishield.backend.model.Zone;
import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.model.enums.PipelineType;
import com.civishield.backend.repository.AlertRepository;
import com.civishield.backend.repository.NodeRepository;
import com.civishield.backend.repository.SensorDataRepository;
import com.civishield.backend.repository.ZoneRepository;
import com.civishield.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Aggregates local backend data into dashboard-ready JSON for the React frontend. */
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final NodeRepository nodeRepository;
    private final AlertRepository alertRepository;
    private final SensorDataRepository sensorDataRepository;
    private final ZoneRepository zoneRepository;

    @Override
    public DashboardSummaryResponse getSummary() {
        long totalNodes = nodeRepository.count();
        long onlineNodes = nodeRepository.countByStatus(NodeStatus.ONLINE);
        long offlineNodes = nodeRepository.countByStatus(NodeStatus.OFFLINE);
        long waterLeakCount = alertRepository.countByPipelineTypeAndStatusNot(PipelineType.WATER, AlertStatus.RESOLVED);
        long gasLeakCount = alertRepository.countByPipelineTypeAndStatusNot(PipelineType.GAS, AlertStatus.RESOLVED);
        long activeAlerts = alertRepository.countByStatus(AlertStatus.OPEN);
        Instant todayStart = Instant.now().truncatedTo(ChronoUnit.DAYS);
        long todayAlerts = alertRepository.countByTimestampGreaterThanEqual(todayStart);
        long criticalAlerts = alertRepository.countBySystemState("CRITICAL");

        List<AlertResponse> recentAlerts = alertRepository.findTop10ByOrderByTimestampDesc()
                .stream().map(AlertMapper::toResponse).toList();

        SensorDataResponse latestLeak = sensorDataRepository.findFirstByOrderByTimestampDesc()
                .map(SensorDataMapper::toResponse).orElse(null);
        AlertResponse lastAlert = alertRepository.findFirstByOrderByTimestampDesc()
                .map(AlertMapper::toResponse).orElse(null);

        double aiRisk = latestLeak != null && latestLeak.getRiskScore() != null
                ? latestLeak.getRiskScore()
                : latestLeak != null && latestLeak.getLeakScore() != null
                ? latestLeak.getLeakScore() * 100.0
                : 0.0;
        double health = Math.max(0.0, Math.min(100.0, 100.0 - aiRisk));

        return DashboardSummaryResponse.builder()
                .totalNodes(totalNodes)
                .onlineNodes(onlineNodes)
                .offlineNodes(offlineNodes)
                .waterLeakCount(waterLeakCount)
                .gasLeakCount(gasLeakCount)
                .activeAlerts(activeAlerts)
                .todayAlerts(todayAlerts)
                .criticalAlerts(criticalAlerts)
                .aiRiskScore(Math.round(aiRisk * 10.0) / 10.0)
                .systemHealthScore(Math.round(health * 10.0) / 10.0)
                .currentState(latestLeak != null ? latestLeak.getSystemState() : "SAFE")
                .nodeId(latestLeak != null ? latestLeak.getNodeId() : null)
                .lastAlert(lastAlert)
                .zoneStatistics(getZoneStatistics())
                .nodeStatusStatistics(getNodeStatistics())
                .latestLeak(latestLeak)
                .systemHealth(getSystemHealth())
                .recentAlerts(List.copyOf(recentAlerts))
                .build();
    }

    @Override
    public Map<String, Long> getZoneStatistics() {
        Map<String, Long> stats = new LinkedHashMap<>();
        for (Zone zone : zoneRepository.findAll()) {
            stats.put(zone.getZoneName(), nodeRepository.countByZoneId(zone.getId()));
        }
        return stats;
    }

    @Override
    public Map<String, Long> getNodeStatistics() {
        Map<String, Long> stats = new LinkedHashMap<>();
        for (NodeStatus status : NodeStatus.values()) {
            stats.put(status.name(), nodeRepository.countByStatus(status));
        }
        return stats;
    }

    @Override
    public Object getLatestLeak() {
        return sensorDataRepository.findFirstByOrderByTimestampDesc()
                .map(SensorDataMapper::toResponse).orElse(null);
    }

    @Override
    public String getSystemHealth() {
        double risk = sensorDataRepository.findFirstByOrderByTimestampDesc()
                .map(SensorDataMapper::toResponse)
                .map(reading -> reading.getRiskScore() != null
                        ? reading.getRiskScore()
                        : reading.getLeakScore() != null ? reading.getLeakScore() * 100.0 : 0.0)
                .orElse(0.0);
        double health = Math.max(0.0, Math.min(100.0, 100.0 - risk));
        if (health >= 70.0) return "HEALTHY";
        if (health >= 40.0) return "DEGRADED";
        return "CRITICAL";
    }
}
