package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.MaintenanceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceLogResponse {
    private String id;
    private String nodeId;
    private String technician;
    private String problem;
    private String actionTaken;
    private MaintenanceStatus status;
    private Instant date;
    private Instant createdAt;
    private Instant updatedAt;
}
