package com.civishield.backend.service;

import com.civishield.backend.dto.request.CityRequest;
import com.civishield.backend.dto.response.CityResponse;

import java.util.List;

public interface CityService {
    CityResponse create(CityRequest request);
    CityResponse update(String id, CityRequest request);
    void delete(String id);
    CityResponse getById(String id);
    List<CityResponse> getAll();
}
