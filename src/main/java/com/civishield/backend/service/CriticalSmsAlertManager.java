package com.civishield.backend.service;

import com.civishield.backend.model.SensorData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class CriticalSmsAlertManager {

    private static final String CRITICAL_STATE = "CRITICAL";

    private final SmsService smsService;
    private final Set<String> activeCriticalNodes = ConcurrentHashMap.newKeySet();

    public void handleSensorRecord(SensorData sensorData) {
        if (sensorData == null || !StringUtils.hasText(sensorData.getNodeId())) {
            return;
        }

        String nodeId = sensorData.getNodeId();
        if (CRITICAL_STATE.equalsIgnoreCase(sensorData.getSystemState())) {
            if (activeCriticalNodes.add(nodeId)) {
                log.info("Critical state detected for node {}; sending SMS alert", nodeId);
                smsService.sendCriticalLeakAlert(sensorData);
            } else {
                log.debug("Critical SMS already sent for node {}; waiting for recovery before sending again", nodeId);
            }
            return;
        }

        if (activeCriticalNodes.remove(nodeId)) {
            log.debug("Critical SMS alert flag reset for node {}", nodeId);
        }
    }
}
