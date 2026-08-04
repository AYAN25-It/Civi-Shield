package com.civishield.backend.controller;

import com.civishield.backend.dto.request.CityRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.CityResponse;
import com.civishield.backend.service.CityService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cities")
@RequiredArgsConstructor
@Tag(name = "City Management", description = "CRUD APIs for cities")
public class CityController {

    private final CityService cityService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CityResponse>> create(@Valid @RequestBody CityRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(cityService.create(request), "City created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CityResponse>> update(@PathVariable String id, @Valid @RequestBody CityRequest request) {
        return ResponseEntity.ok(ApiResponse.success(cityService.update(id, request), "City updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        cityService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "City deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CityResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(cityService.getById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<java.util.List<CityResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(cityService.getAll()));
    }
}
