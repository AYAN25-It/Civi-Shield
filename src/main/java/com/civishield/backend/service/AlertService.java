package com.civishield.backend.service;

import com.civishield.backend.dto.request.AlertRequest;
import com.civishield.backend.dto.request.AlertUpdateRequest;
import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.model.enums.AlertStatus;

public interface AlertService {
    PageResponse<AlertResponse> getAll(AlertStatus status, int page, int size);
    PageResponse<AlertResponse> getHistory(String systemState, AlertStatus status, int page, int size);
    AlertResponse getLatest();
    AlertResponse create(AlertRequest request);
    AlertResponse update(String id, AlertUpdateRequest request);
    AlertResponse resolve(String id, String resolvedBy);
    AlertResponse getById(String id);
}
