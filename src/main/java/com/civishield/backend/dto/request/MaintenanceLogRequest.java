package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.MaintenanceStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.Instant;

@Data
public class MaintenanceLogRequest {

    @NotBlank(message = "Node id is required")
    private String nodeId;

    @NotBlank(message = "Technician is required")
    private String technician;

    @NotBlank(message = "Problem description is required")
    private String problem;

    private String actionTaken;

    private MaintenanceStatus status;

    private Instant date;
}
