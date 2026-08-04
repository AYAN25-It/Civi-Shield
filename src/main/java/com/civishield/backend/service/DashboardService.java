package com.civishield.backend.service;

import com.civishield.backend.dto.response.DashboardSummaryResponse;

import java.util.Map;

public interface DashboardService {
    DashboardSummaryResponse getSummary();
    Map<String, Long> getZoneStatistics();
    Map<String, Long> getNodeStatistics();
    Object getLatestLeak();
    String getSystemHealth();
}
