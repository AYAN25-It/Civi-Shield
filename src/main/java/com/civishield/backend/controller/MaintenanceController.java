package com.civishield.backend.controller;

import com.civishield.backend.dto.request.MaintenanceLogRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.MaintenanceLogResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.service.MaintenanceService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
@Tag(name = "Maintenance Logs", description = "Record and track node maintenance activity")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    @PostMapping
    public ResponseEntity<ApiResponse<MaintenanceLogResponse>> create(@Valid @RequestBody MaintenanceLogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(maintenanceService.create(request), "Maintenance log created"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MaintenanceLogResponse>> update(@PathVariable String id, @Valid @RequestBody MaintenanceLogRequest request) {
        return ResponseEntity.ok(ApiResponse.success(maintenanceService.update(id, request), "Maintenance log updated"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        maintenanceService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Maintenance log deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaintenanceLogResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(maintenanceService.getById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<MaintenanceLogResponse>>> getAll(
            @RequestParam(required = false) String nodeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var result = nodeId != null ? maintenanceService.getByNodeId(nodeId, page, size) : maintenanceService.getAll(page, size);
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
