package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.RiskLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class ZoneRequest {

    @NotBlank(message = "City id is required")
    private String cityId;

    @NotBlank(message = "Zone name is required")
    private String zoneName;

    @Min(value = 0, message = "Area must be positive")
    private Double area;

    @NotNull(message = "Risk level is required")
    private RiskLevel riskLevel;
}
