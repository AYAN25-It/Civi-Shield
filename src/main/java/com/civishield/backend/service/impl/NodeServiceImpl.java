package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.NodeRequest;
import com.civishield.backend.dto.response.NodeResponse;
import com.civishield.backend.exception.DuplicateResourceException;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.NodeMapper;
import com.civishield.backend.model.Node;
import com.civishield.backend.repository.NodeRepository;
import com.civishield.backend.service.NodeService;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NodeServiceImpl implements NodeService {

    private final NodeRepository nodeRepository;
    private final BroadcastService broadcastService;

    @Override
    public NodeResponse create(NodeRequest request) {
        if (request.getNodeId() != null && !request.getNodeId().isBlank() && nodeRepository.existsById(request.getNodeId())) {
            throw new DuplicateResourceException("Node already exists: " + request.getNodeId());
        }
        Node node = nodeRepository.save(NodeMapper.toEntity(request));
        log.info("Node created: {}", node.getId());
        NodeResponse response = NodeMapper.toResponse(node);
        broadcastService.broadcastNodeStatus(response);
        return response;
    }

    @Override
    public NodeResponse update(String id, NodeRequest request) {
        Node node = findNodeOrThrow(id);
        NodeMapper.updateEntity(node, request);
        Node saved = nodeRepository.save(node);
        NodeResponse response = NodeMapper.toResponse(saved);
        broadcastService.broadcastNodeStatus(response);
        return response;
    }

    @Override
    public void delete(String id) {
        Node node = findNodeOrThrow(id);
        nodeRepository.delete(node);
        log.info("Node deleted: {}", id);
    }

    @Override
    public NodeResponse getById(String id) {
        return NodeMapper.toResponse(findNodeOrThrow(id));
    }

    @Override
    public List<NodeResponse> getAll() {
        return nodeRepository.findAll().stream().map(NodeMapper::toResponse).toList();
    }

    @Override
    public List<NodeResponse> getByZoneId(String zoneId) {
        return nodeRepository.findByZoneId(zoneId).stream().map(NodeMapper::toResponse).toList();
    }

    @Override
    public List<NodeResponse> getByGatewayId(String gatewayId) {
        return nodeRepository.findByGatewayId(gatewayId).stream().map(NodeMapper::toResponse).toList();
    }

    private Node findNodeOrThrow(String id) {
        return nodeRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Node", id));
    }
}
