package com.civishield.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CityResponse {
    private String id;
    private String cityName;
    private String state;
    private String country;
    private Instant createdAt;
    private Instant updatedAt;
}
