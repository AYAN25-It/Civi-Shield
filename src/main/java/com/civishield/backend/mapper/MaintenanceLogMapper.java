package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.MaintenanceLogRequest;
import com.civishield.backend.dto.response.MaintenanceLogResponse;
import com.civishield.backend.model.MaintenanceLog;
import com.civishield.backend.model.enums.MaintenanceStatus;

import java.time.Instant;

public final class MaintenanceLogMapper {

    private MaintenanceLogMapper() {}

    public static MaintenanceLog toEntity(MaintenanceLogRequest req) {
        return MaintenanceLog.builder()
                .nodeId(req.getNodeId())
                .technician(req.getTechnician())
                .problem(req.getProblem())
                .actionTaken(req.getActionTaken())
                .status(req.getStatus() != null ? req.getStatus() : MaintenanceStatus.PENDING)
                .date(req.getDate() != null ? req.getDate() : Instant.now())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }

    public static void updateEntity(MaintenanceLog log, MaintenanceLogRequest req) {
        log.setTechnician(req.getTechnician());
        log.setProblem(req.getProblem());
        log.setActionTaken(req.getActionTaken());
        if (req.getStatus() != null) log.setStatus(req.getStatus());
        if (req.getDate() != null) log.setDate(req.getDate());
        log.setUpdatedAt(Instant.now());
    }

    public static MaintenanceLogResponse toResponse(MaintenanceLog log) {
        if (log == null) return null;
        return MaintenanceLogResponse.builder()
                .id(log.getId())
                .nodeId(log.getNodeId())
                .technician(log.getTechnician())
                .problem(log.getProblem())
                .actionTaken(log.getActionTaken())
                .status(log.getStatus())
                .date(log.getDate())
                .createdAt(log.getCreatedAt())
                .updatedAt(log.getUpdatedAt())
                .build();
    }
}
