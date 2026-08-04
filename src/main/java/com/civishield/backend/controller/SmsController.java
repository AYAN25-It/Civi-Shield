package com.civishield.backend.controller;

import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.service.SmsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/sms")
@RequiredArgsConstructor
@Tag(name = "SMS", description = "SMS alert utilities")
public class SmsController {

    private final SmsService smsService;

    @PostMapping("/demo-leak")
    @Operation(summary = "Send a demo critical leak SMS alert")
    public ResponseEntity<ApiResponse<Void>> sendDemoLeakSms() {
        SensorData demoAlert = SensorData.builder()
                .nodeId("NODE-001")
                .flowRate(12.50)
                .riskScore(92.0)
                .systemState("CRITICAL")
                .timestamp(Instant.now())
                .build();

        smsService.sendCriticalLeakAlert(demoAlert);
        return ResponseEntity.ok(ApiResponse.success(null, "Demo leak SMS trigger executed"));
    }
}
