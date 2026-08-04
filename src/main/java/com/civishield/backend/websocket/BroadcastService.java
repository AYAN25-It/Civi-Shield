package com.civishield.backend.websocket;

import com.civishield.backend.dto.response.AlertResponse;
import com.civishield.backend.dto.response.DashboardSummaryResponse;
import com.civishield.backend.dto.response.NodeResponse;
import com.civishield.backend.dto.response.SensorDataResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

/** Central place for broadcasting real-time events to connected WebSocket clients. */
@Slf4j
@Service
@RequiredArgsConstructor
public class BroadcastService {

    private static final String SENSOR_DATA_TOPIC = "/topic/sensor-data";
    private static final String ALERTS_TOPIC = "/topic/alerts";
    private static final String NODE_STATUS_TOPIC = "/topic/node-status";
    private static final String DASHBOARD_TOPIC = "/topic/dashboard";

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcastSensorData(SensorDataResponse data) {
        log.debug("Broadcasting sensor data for node {}", data.getNodeId());
        messagingTemplate.convertAndSend(SENSOR_DATA_TOPIC, data);
    }

    public void broadcastAlert(AlertResponse alert) {
        log.info("Broadcasting alert [{}] for node {}", alert.getSeverity(), alert.getNodeId());
        messagingTemplate.convertAndSend(ALERTS_TOPIC, alert);
    }

    public void broadcastNodeStatus(NodeResponse node) {
        log.debug("Broadcasting node status change for node {}", node.getId());
        messagingTemplate.convertAndSend(NODE_STATUS_TOPIC, node);
    }

    public void broadcastDashboardUpdate(DashboardSummaryResponse summary) {
        log.debug("Broadcasting dashboard update");
        messagingTemplate.convertAndSend(DASHBOARD_TOPIC, summary);
    }
}
