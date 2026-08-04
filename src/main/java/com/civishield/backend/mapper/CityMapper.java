package com.civishield.backend.mapper;

import com.civishield.backend.dto.request.CityRequest;
import com.civishield.backend.dto.response.CityResponse;
import com.civishield.backend.model.City;

import java.time.Instant;

public final class CityMapper {

    private CityMapper() {}

    public static City toEntity(CityRequest req) {
        return City.builder()
                .cityName(req.getCityName())
                .state(req.getState())
                .country(req.getCountry())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }

    public static void updateEntity(City city, CityRequest req) {
        city.setCityName(req.getCityName());
        city.setState(req.getState());
        city.setCountry(req.getCountry());
        city.setUpdatedAt(Instant.now());
    }

    public static CityResponse toResponse(City city) {
        if (city == null) return null;
        return CityResponse.builder()
                .id(city.getId())
                .cityName(city.getCityName())
                .state(city.getState())
                .country(city.getCountry())
                .createdAt(city.getCreatedAt())
                .updatedAt(city.getUpdatedAt())
                .build();
    }
}
