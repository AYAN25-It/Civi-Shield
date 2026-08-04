package com.civishield.backend.service;

import com.civishield.backend.dto.request.NodeRequest;
import com.civishield.backend.dto.response.NodeResponse;

import java.util.List;

public interface NodeService {
    NodeResponse create(NodeRequest request);
    NodeResponse update(String id, NodeRequest request);
    void delete(String id);
    NodeResponse getById(String id);
    List<NodeResponse> getAll();
    List<NodeResponse> getByZoneId(String zoneId);
    List<NodeResponse> getByGatewayId(String gatewayId);
}
