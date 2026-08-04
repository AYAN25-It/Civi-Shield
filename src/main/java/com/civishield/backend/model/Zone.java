package com.civishield.backend.model;

import com.civishield.backend.model.enums.RiskLevel;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "zones")
public class Zone {

    @Id
    private String id;

    @Indexed
    private String cityId;

    private String zoneName;

    private Double area;

    private RiskLevel riskLevel;

    private Instant createdAt;

    private Instant updatedAt;
}
