package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.SensorDataRequest;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.dto.response.SensorDataResponse;
import com.civishield.backend.mapper.SensorDataMapper;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.repository.SensorDataRepository;
import com.civishield.backend.service.CriticalSmsAlertManager;
import com.civishield.backend.service.LeakDetectionService;
import com.civishield.backend.service.SensorDataService;
import com.civishield.backend.websocket.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SensorDataServiceImpl implements SensorDataService {

    private final SensorDataRepository sensorDataRepository;
    private final LeakDetectionService leakDetectionService;
    private final BroadcastService broadcastService;
    private final CriticalSmsAlertManager criticalSmsAlertManager;

    @Override
    public SensorDataResponse ingest(SensorDataRequest request) {
        SensorData sensorData = SensorDataMapper.toEntity(request);
        SensorData analyzed = leakDetectionService.analyze(sensorData);
        SensorData saved = sensorDataRepository.save(analyzed);
        criticalSmsAlertManager.handleSensorRecord(saved);

        SensorDataResponse response = SensorDataMapper.toResponse(saved);
        broadcastService.broadcastSensorData(response);

        log.debug("Sensor data ingested for node {} - leak status: {}", saved.getNodeId(), saved.getLeakStatus());
        return response;
    }

    @Override
    public PageResponse<SensorDataResponse> getAll(int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "timestamp"));
        return PageResponse.from(sensorDataRepository.findAll(pageable).map(SensorDataMapper::toResponse));
    }

    @Override
    public PageResponse<SensorDataResponse> getByNodeId(String nodeId, int page, int size) {
        var pageable = PageRequest.of(page, size);
        return PageResponse.from(sensorDataRepository.findByNodeIdOrderByTimestampDesc(nodeId, pageable).map(SensorDataMapper::toResponse));
    }

    @Override
    public PageResponse<SensorDataResponse> getByZoneId(String zoneId, int page, int size) {
        var pageable = PageRequest.of(page, size);
        return PageResponse.from(sensorDataRepository.findByZoneIdOrderByTimestampDesc(zoneId, pageable).map(SensorDataMapper::toResponse));
    }

    @Override
    public List<SensorDataResponse> getLatest() {
        return sensorDataRepository.findTop50ByOrderByTimestampDesc().stream().map(SensorDataMapper::toResponse).toList();
    }
}
