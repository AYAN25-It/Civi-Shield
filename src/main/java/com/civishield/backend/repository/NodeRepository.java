package com.civishield.backend.repository;

import com.civishield.backend.model.Node;
import com.civishield.backend.model.enums.NodeStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NodeRepository extends MongoRepository<Node, String> {
    List<Node> findByZoneId(String zoneId);
    List<Node> findByGatewayId(String gatewayId);
    long countByStatus(NodeStatus status);
    long countByZoneId(String zoneId);
}
