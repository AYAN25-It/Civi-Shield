package com.civishield.backend.service;

import com.civishield.backend.model.SensorData;

public interface SmsService {
    void sendCriticalLeakAlert(SensorData sensorData);
}
