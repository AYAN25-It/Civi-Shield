package com.civishield.backend.controller;

import com.civishield.backend.dto.request.NodeRequest;
import com.civishield.backend.dto.response.ApiResponse;
import com.civishield.backend.dto.response.NodeResponse;
import com.civishield.backend.service.NodeService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nodes")
@RequiredArgsConstructor
@Tag(name = "IoT Node Management", description = "CRUD APIs for IoT sensor nodes")
public class NodeController {

    private final NodeService nodeService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<NodeResponse>> create(@Valid @RequestBody NodeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(nodeService.create(request), "Node created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<NodeResponse>> update(@PathVariable String id, @Valid @RequestBody NodeRequest request) {
        return ResponseEntity.ok(ApiResponse.success(nodeService.update(id, request), "Node updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        nodeService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Node deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<NodeResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(nodeService.getById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NodeResponse>>> getAll(
            @RequestParam(required = false) String zoneId,
            @RequestParam(required = false) String gatewayId) {
        List<NodeResponse> nodes;
        if (zoneId != null) {
            nodes = nodeService.getByZoneId(zoneId);
        } else if (gatewayId != null) {
            nodes = nodeService.getByGatewayId(gatewayId);
        } else {
            nodes = nodeService.getAll();
        }
        return ResponseEntity.ok(ApiResponse.success(nodes));
    }
}
