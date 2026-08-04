package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.ZoneRequest;
import com.civishield.backend.dto.response.ZoneResponse;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.ZoneMapper;
import com.civishield.backend.model.Zone;
import com.civishield.backend.repository.ZoneRepository;
import com.civishield.backend.service.ZoneService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ZoneServiceImpl implements ZoneService {

    private final ZoneRepository zoneRepository;

    @Override
    public ZoneResponse create(ZoneRequest request) {
        Zone zone = zoneRepository.save(ZoneMapper.toEntity(request));
        log.info("Zone created: {}", zone.getId());
        return ZoneMapper.toResponse(zone);
    }

    @Override
    public ZoneResponse update(String id, ZoneRequest request) {
        Zone zone = findZoneOrThrow(id);
        ZoneMapper.updateEntity(zone, request);
        return ZoneMapper.toResponse(zoneRepository.save(zone));
    }

    @Override
    public void delete(String id) {
        Zone zone = findZoneOrThrow(id);
        zoneRepository.delete(zone);
        log.info("Zone deleted: {}", id);
    }

    @Override
    public ZoneResponse getById(String id) {
        return ZoneMapper.toResponse(findZoneOrThrow(id));
    }

    @Override
    public List<ZoneResponse> getAll() {
        return zoneRepository.findAll().stream().map(ZoneMapper::toResponse).toList();
    }

    @Override
    public List<ZoneResponse> getByCityId(String cityId) {
        return zoneRepository.findByCityId(cityId).stream().map(ZoneMapper::toResponse).toList();
    }

    private Zone findZoneOrThrow(String id) {
        return zoneRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Zone", id));
    }
}
