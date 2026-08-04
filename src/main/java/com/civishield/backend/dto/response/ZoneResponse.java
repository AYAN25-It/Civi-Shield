package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.RiskLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ZoneResponse {
    private String id;
    private String cityId;
    private String zoneName;
    private Double area;
    private RiskLevel riskLevel;
    private Instant createdAt;
    private Instant updatedAt;
}
