package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.ZoneRequest;
import com.civishield.backend.dto.response.ZoneResponse;
import com.civishield.backend.model.Zone;

import java.time.Instant;

public final class ZoneMapper {

    private ZoneMapper() {}

    public static Zone toEntity(ZoneRequest req) {
        return Zone.builder()
                .cityId(req.getCityId())
                .zoneName(req.getZoneName())
                .area(req.getArea())
                .riskLevel(req.getRiskLevel())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }

    public static void updateEntity(Zone zone, ZoneRequest req) {
        zone.setCityId(req.getCityId());
        zone.setZoneName(req.getZoneName());
        zone.setArea(req.getArea());
        zone.setRiskLevel(req.getRiskLevel());
        zone.setUpdatedAt(Instant.now());
    }

    public static ZoneResponse toResponse(Zone zone) {
        if (zone == null) return null;
        return ZoneResponse.builder()
                .id(zone.getId())
                .cityId(zone.getCityId())
                .zoneName(zone.getZoneName())
                .area(zone.getArea())
                .riskLevel(zone.getRiskLevel())
                .createdAt(zone.getCreatedAt())
                .updatedAt(zone.getUpdatedAt())
                .build();
    }
}
