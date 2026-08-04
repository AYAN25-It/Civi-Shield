package com.civishield.backend.controller;

import com.civishield.backend.dto.request.GatewayRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.GatewayResponse;
import com.civishield.backend.service.GatewayService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gateways")
@RequiredArgsConstructor
@Tag(name = "Gateway Management", description = "CRUD APIs for local WiFi/IoT gateways")
public class GatewayController {

    private final GatewayService gatewayService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GatewayResponse>> create(@Valid @RequestBody GatewayRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(gatewayService.create(request), "Gateway created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GatewayResponse>> update(@PathVariable String id, @Valid @RequestBody GatewayRequest request) {
        return ResponseEntity.ok(ApiResponse.success(gatewayService.update(id, request), "Gateway updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        gatewayService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Gateway deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GatewayResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(gatewayService.getById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GatewayResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(gatewayService.getAll()));
    }
}
