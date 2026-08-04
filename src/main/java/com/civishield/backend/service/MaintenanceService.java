package com.civishield.backend.service;

import com.civishield.backend.dto.request.MaintenanceLogRequest;
import com.civishield.backend.dto.response.MaintenanceLogResponse;
import com.civishield.backend.dto.response.PageResponse;

public interface MaintenanceService {
    MaintenanceLogResponse create(MaintenanceLogRequest request);
    MaintenanceLogResponse update(String id, MaintenanceLogRequest request);
    void delete(String id);
    MaintenanceLogResponse getById(String id);
    PageResponse<MaintenanceLogResponse> getAll(int page, int size);
    PageResponse<MaintenanceLogResponse> getByNodeId(String nodeId, int page, int size);
}
