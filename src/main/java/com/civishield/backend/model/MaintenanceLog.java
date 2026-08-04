package com.civishield.backend.model;

import com.civishield.backend.model.enums.MaintenanceStatus;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "maintenanceLogs")
public class MaintenanceLog {

    @Id
    private String id;

    @Indexed
    private String nodeId;

    private String technician;

    private String problem;

    private String actionTaken;

    private MaintenanceStatus status;

    private Instant date;

    private Instant createdAt;

    private Instant updatedAt;
}
