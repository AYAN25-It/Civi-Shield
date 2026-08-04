package com.civishield.backend.controller;

import com.civishield.backend.dto.request.ZoneRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.ZoneResponse;
import com.civishield.backend.service.ZoneService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/zones")
@RequiredArgsConstructor
@Tag(name = "Zone Management", description = "CRUD APIs for zones")
public class ZoneController {

    private final ZoneService zoneService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ZoneResponse>> create(@Valid @RequestBody ZoneRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(zoneService.create(request), "Zone created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ZoneResponse>> update(@PathVariable String id, @Valid @RequestBody ZoneRequest request) {
        return ResponseEntity.ok(ApiResponse.success(zoneService.update(id, request), "Zone updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        zoneService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Zone deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ZoneResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(zoneService.getById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ZoneResponse>>> getAll(@RequestParam(required = false) String cityId) {
        List<ZoneResponse> zones = cityId != null ? zoneService.getByCityId(cityId) : zoneService.getAll();
        return ResponseEntity.ok(ApiResponse.success(zones));
    }
}
