package com.civishield.backend.service;

import com.civishield.backend.dto.request.SensorDataRequest;
import com.civishield.backend.model.SensorData;

public interface LeakDetectionService {
    /**
     * Runs rule-based + AI-assisted leak detection on a freshly ingested sensor reading,
     * updates its leak score / status, generates an alert if thresholds are breached,
     * and broadcasts updates over WebSocket.
     */
    SensorData analyze(SensorData sensorData);
}
