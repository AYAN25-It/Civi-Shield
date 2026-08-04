package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.AlertStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AlertUpdateRequest {

    @NotNull(message = "Status is required")
    private AlertStatus status;

    private String note;
}
