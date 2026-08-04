package com.civishield.backend.service;

import com.civishield.backend.dto.request.SensorDataRequest;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.dto.response.SensorDataResponse;

import java.util.List;

public interface SensorDataService {
    SensorDataResponse ingest(SensorDataRequest request);
    PageResponse<SensorDataResponse> getAll(int page, int size);
    PageResponse<SensorDataResponse> getByNodeId(String nodeId, int page, int size);
    PageResponse<SensorDataResponse> getByZoneId(String zoneId, int page, int size);
    List<SensorDataResponse> getLatest();
}
