package com.civishield.backend.dashboard;

import com.civishield.backend.mapper.NodeMapper;
import com.civishield.backend.model.Node;
import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.repository.NodeRepository;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

/**
 * Periodically scans nodes and flips any node that hasn't reported telemetry
 * within the stale-timeout window to OFFLINE, broadcasting the change.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NodeHealthMonitor {

    private static final long STALE_TIMEOUT_MINUTES = 15;

    private final NodeRepository nodeRepository;
    private final BroadcastService broadcastService;

    @Scheduled(fixedRate = 5 * 60 * 1000) // every 5 minutes
    public void checkNodeHealth() {
        Instant staleThreshold = Instant.now().minus(STALE_TIMEOUT_MINUTES, ChronoUnit.MINUTES);

        for (Node node : nodeRepository.findAll()) {
            boolean isStale = node.getLastSeen() == null || node.getLastSeen().isBefore(staleThreshold);
            if (isStale && node.getStatus() == NodeStatus.ONLINE) {
                node.setStatus(NodeStatus.OFFLINE);
                Node saved = nodeRepository.save(node);
                log.warn("Node {} marked OFFLINE due to inactivity", node.getId());
                broadcastService.broadcastNodeStatus(NodeMapper.toResponse(saved));
            }
        }
    }
}
