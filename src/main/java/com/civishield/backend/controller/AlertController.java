package com.civishield.backend.controller;

import com.civishield.backend.dto.request.AlertRequest;
import com.civishield.backend.dto.request.AlertUpdateRequest;
import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.model.enums.AlertStatus;
import com.civishield.backend.service.AlertService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
@Tag(name = "Alert Management", description = "View, update, and resolve leak alerts")
public class AlertController {

    private final AlertService alertService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AlertResponse>>> getAll(
            @RequestParam(required = false) AlertStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(alertService.getAll(status, page, size)));
    }

    @GetMapping("/latest")
    public ResponseEntity<ApiResponse<AlertResponse>> getLatest() {
        return ResponseEntity.ok(ApiResponse.success(alertService.getLatest()));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<PageResponse<AlertResponse>>> getHistory(
            @RequestParam(required = false) String systemState,
            @RequestParam(required = false) AlertStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        return ResponseEntity.ok(ApiResponse.success(alertService.getHistory(systemState, status, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AlertResponse>> create(@Valid @RequestBody AlertRequest request) {
        return ResponseEntity.ok(ApiResponse.success(alertService.create(request), "Alert recorded"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(alertService.getById(id)));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertResponse>> update(@PathVariable String id, @Valid @RequestBody AlertUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.success(alertService.update(id, request), "Alert updated"));
    }

    @PostMapping("/{id}/resolve")
    public ResponseEntity<ApiResponse<AlertResponse>> resolve(@PathVariable String id, Authentication authentication) {
        String resolvedBy = authentication != null ? authentication.getName() : "system";
        return ResponseEntity.ok(ApiResponse.success(alertService.resolve(id, resolvedBy), "Alert resolved"));
    }
}
