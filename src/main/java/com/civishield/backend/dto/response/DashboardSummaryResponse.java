package com.civishield.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryResponse {

    private long totalNodes;

    private long onlineNodes;

    private long offlineNodes;

    private long waterLeakCount;

    private long gasLeakCount;

    private long activeAlerts;

    private long todayAlerts;

    private long criticalAlerts;

    private Double aiRiskScore;

    private Double systemHealthScore;

    private String currentState;

    private String nodeId;

    private Object lastAlert;

    private Map<String, Long> zoneStatistics;

    private Map<String, Long> nodeStatusStatistics;

    private Object latestLeak;

    private String systemHealth;

    private List<Object> recentAlerts;
}
