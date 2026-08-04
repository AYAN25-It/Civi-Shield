package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.CityRequest;
import com.civishield.backend.dto.response.CityResponse;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.CityMapper;
import com.civishield.backend.model.City;
import com.civishield.backend.repository.CityRepository;
import com.civishield.backend.service.CityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class CityServiceImpl implements CityService {

    private final CityRepository cityRepository;

    @Override
    public CityResponse create(CityRequest request) {
        City city = cityRepository.save(CityMapper.toEntity(request));
        log.info("City created: {}", city.getId());
        return CityMapper.toResponse(city);
    }

    @Override
    public CityResponse update(String id, CityRequest request) {
        City city = findCityOrThrow(id);
        CityMapper.updateEntity(city, request);
        return CityMapper.toResponse(cityRepository.save(city));
    }

    @Override
    public void delete(String id) {
        City city = findCityOrThrow(id);
        cityRepository.delete(city);
        log.info("City deleted: {}", id);
    }

    @Override
    public CityResponse getById(String id) {
        return CityMapper.toResponse(findCityOrThrow(id));
    }

    @Override
    public List<CityResponse> getAll() {
        return cityRepository.findAll().stream().map(CityMapper::toResponse).toList();
    }

    private City findCityOrThrow(String id) {
        return cityRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("City", id));
    }
}
