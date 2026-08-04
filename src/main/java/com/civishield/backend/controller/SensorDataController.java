package com.civishield.backend.controller;

import com.civishield.backend.dto.request.SensorDataRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.service.SensorDataService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sensor-data")
@RequiredArgsConstructor
@Tag(name = "Sensor Data", description = "Ingest and query time-series sensor readings")
public class SensorDataController {

    private final SensorDataService sensorDataService;

    @PostMapping
    public ResponseEntity<ApiResponse<SensorDataResponse>> ingest(@Valid @RequestBody SensorDataRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(sensorDataService.ingest(request), "Sensor data recorded"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<SensorDataResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(sensorDataService.getAll(page, size)));
    }

    @GetMapping("/node/{id}")
    public ResponseEntity<ApiResponse<PageResponse<SensorDataResponse>>> getByNode(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(sensorDataService.getByNodeId(id, page, size)));
    }

    @GetMapping("/zone/{id}")
    public ResponseEntity<ApiResponse<PageResponse<SensorDataResponse>>> getByZone(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(sensorDataService.getByZoneId(id, page, size)));
    }

    @GetMapping("/latest")
    public ResponseEntity<ApiResponse<List<SensorDataResponse>>> getLatest() {
        return ResponseEntity.ok(ApiResponse.success(sensorDataService.getLatest()));
    }
}
