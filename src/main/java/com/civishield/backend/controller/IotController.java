package com.civishield.backend.controller;

import com.civishield.backend.dto.request.IotPayloadRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.iot.IotReceiverService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping({"/api/iot", "/iot"})
@RequiredArgsConstructor
@Tag(name = "WiFi IoT Receiver", description = "HTTP ingestion endpoint for ESP8266/ESP32 WiFi sensor modules")
public class IotController {

    private final IotReceiverService iotReceiverService;

    @PostMapping("/data")
    @Operation(summary = "Receive sensor data from a WiFi module, run leak detection, save it, and broadcast updates")
    public ResponseEntity<ApiResponse<SensorDataResponse>> receive(@Valid @RequestBody IotPayloadRequest payload) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(iotReceiverService.receive(payload), "WiFi IoT data processed"));
    }

    @GetMapping("/latest")
    @Operation(summary = "Get the latest live sensor reading received from a WiFi module")
    public ResponseEntity<ApiResponse<List<SensorDataResponse>>> latest() {
        return ResponseEntity.ok(ApiResponse.success(iotReceiverService.getLatestReading()));
    }
}
