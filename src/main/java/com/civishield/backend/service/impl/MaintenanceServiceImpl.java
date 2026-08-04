package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.MaintenanceLogRequest;
import com.civishield.backend.dto.response.MaintenanceLogResponse;
import com.civishield.backend.dto.response.PageResponse;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.MaintenanceLogMapper;
import com.civishield.backend.model.MaintenanceLog;
import com.civishield.backend.repository.MaintenanceLogRepository;
import com.civishield.backend.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class MaintenanceServiceImpl implements MaintenanceService {

    private final MaintenanceLogRepository maintenanceLogRepository;

    @Override
    public MaintenanceLogResponse create(MaintenanceLogRequest request) {
        MaintenanceLog log = maintenanceLogRepository.save(MaintenanceLogMapper.toEntity(request));
        return MaintenanceLogMapper.toResponse(log);
    }

    @Override
    public MaintenanceLogResponse update(String id, MaintenanceLogRequest request) {
        MaintenanceLog log = findOrThrow(id);
        MaintenanceLogMapper.updateEntity(log, request);
        return MaintenanceLogMapper.toResponse(maintenanceLogRepository.save(log));
    }

    @Override
    public void delete(String id) {
        maintenanceLogRepository.delete(findOrThrow(id));
    }

    @Override
    public MaintenanceLogResponse getById(String id) {
        return MaintenanceLogMapper.toResponse(findOrThrow(id));
    }

    @Override
    public PageResponse<MaintenanceLogResponse> getAll(int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "date"));
        return PageResponse.from(maintenanceLogRepository.findAll(pageable).map(MaintenanceLogMapper::toResponse));
    }

    @Override
    public PageResponse<MaintenanceLogResponse> getByNodeId(String nodeId, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "date"));
        return PageResponse.from(maintenanceLogRepository.findByNodeId(nodeId, pageable).map(MaintenanceLogMapper::toResponse));
    }

    private MaintenanceLog findOrThrow(String id) {
        return maintenanceLogRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("MaintenanceLog", id));
    }
}
