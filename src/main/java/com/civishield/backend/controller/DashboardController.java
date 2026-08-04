package com.civishield.backend.controller;

import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.DashboardSummaryResponse;
import com.civishield.backend.service.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Aggregated statistics for the frontend dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getSummary() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getSummary()));
    }

    @GetMapping("/zone-statistics")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getZoneStatistics() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getZoneStatistics()));
    }

    @GetMapping("/node-statistics")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getNodeStatistics() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getNodeStatistics()));
    }

    @GetMapping("/latest-leak")
    public ResponseEntity<ApiResponse<Object>> getLatestLeak() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getLatestLeak()));
    }

    @GetMapping("/system-health")
    public ResponseEntity<ApiResponse<String>> getSystemHealth() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getSystemHealth()));
    }
}
