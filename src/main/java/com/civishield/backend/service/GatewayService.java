package com.civishield.backend.service;

import com.civishield.backend.dto.request.GatewayRequest;
import com.civishield.backend.dto.response.GatewayResponse;

import java.util.List;

public interface GatewayService {
    GatewayResponse create(GatewayRequest request);
    GatewayResponse update(String id, GatewayRequest request);
    void delete(String id);
    GatewayResponse getById(String id);
    List<GatewayResponse> getAll();
}
