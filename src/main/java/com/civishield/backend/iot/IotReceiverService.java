package com.civishield.backend.iot;

import com.civishield.backend.dto.request.IotPayloadRequest;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.mapper.NodeMapper;
import com.civishield.backend.mapper.SensorDataMapper;
import com.civishield.backend.model.Node;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.model.enums.LeakStatus;
import com.civishield.backend.model.enums.NodeStatus;
import com.civishield.backend.repository.NodeRepository;
import com.civishield.backend.repository.SensorDataRepository;
import com.civishield.backend.service.CriticalSmsAlertManager;
import com.civishield.backend.service.LeakDetectionService;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class IotReceiverService {

    private final NodeRepository nodeRepository;
    private final SensorDataRepository sensorDataRepository;
    private final LeakDetectionService leakDetectionService;
    private final BroadcastService broadcastService;
    private final CriticalSmsAlertManager criticalSmsAlertManager;

    public SensorDataResponse receive(IotPayloadRequest payload) {
        Node node = nodeRepository.findById(payload.getNodeId()).orElse(null);
        Instant receivedAt = payload.getTimestamp() != null ? payload.getTimestamp() : Instant.now();

        if (node != null) {
            node.setLastSeen(receivedAt);
            if (payload.getBatteryLevel() != null) node.setBatteryLevel(payload.getBatteryLevel());
            if (payload.getSignalStrength() != null) node.setSignalStrength(payload.getSignalStrength());
            if (node.getStatus() != NodeStatus.ONLINE) node.setStatus(NodeStatus.ONLINE);
            Node savedNode = nodeRepository.save(node);
            broadcastService.broadcastNodeStatus(NodeMapper.toResponse(savedNode));
        }

        SensorData sensorData = SensorData.builder()
                .nodeId(payload.getNodeId())
                .zoneId(node != null ? node.getZoneId() : payload.getZoneId())
                .flowRate(payload.getFlowRate())
                .totalVolume(payload.getTotalVolume())
                .pressure(payload.getPressure() != null ? payload.getPressure() : 0.0)
                .sound(payload.getSound())
                .soundLevel(resolveSoundLevel(payload))
                .piezo(payload.getPiezo())
                .vibration(payload.getVibration())
                .operationalHours(payload.getOperationalHours() != null ? payload.getOperationalHours() : 0)
                .latitude(payload.getLatitude() != null ? payload.getLatitude() : node != null ? node.getLatitude() : null)
                .longitude(payload.getLongitude() != null ? payload.getLongitude() : node != null ? node.getLongitude() : null)
                .deviceRiskScore(payload.getRiskScore())
                .leakStatus(LeakStatus.NORMAL)
                .timestamp(receivedAt)
                .build();

        SensorData processed = leakDetectionService.analyze(sensorData);
        SensorData saved = sensorDataRepository.save(processed);
        criticalSmsAlertManager.handleSensorRecord(saved);

        SensorDataResponse response = SensorDataMapper.toResponse(saved);
        broadcastService.broadcastSensorData(response);

        log.info("WiFi IoT payload processed for node {} - state: {}, AI risk: {}",
                payload.getNodeId(), saved.getSystemState(), saved.getRiskScore());
        return response;
    }

    public List<SensorDataResponse> getLatestReading() {
        return sensorDataRepository.findFirstByOrderByTimestampDesc()
                .map(SensorDataMapper::toResponse)
                .map(response -> List.of(response))
                .orElseGet(List::of);
    }

    private Double resolveSoundLevel(IotPayloadRequest payload) {
        if (payload.getSoundLevel() != null) {
            return payload.getSoundLevel();
        }
        return Boolean.TRUE.equals(payload.getSound()) ? 1.0 : 0.0;
    }

}
