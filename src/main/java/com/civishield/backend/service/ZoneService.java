package com.civishield.backend.service;

import com.civishield.backend.dto.request.ZoneRequest;
import com.civishield.backend.dto.response.ZoneResponse;

import java.util.List;

public interface ZoneService {
    ZoneResponse create(ZoneRequest request);
    ZoneResponse update(String id, ZoneRequest request);
    void delete(String id);
    ZoneResponse getById(String id);
    List<ZoneResponse> getAll();
    List<ZoneResponse> getByCityId(String cityId);
}
