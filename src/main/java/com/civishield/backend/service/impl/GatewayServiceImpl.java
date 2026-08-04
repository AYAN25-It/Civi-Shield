package com.civishield.backend.service.impl;

import com.civishield.backend.dto.request.GatewayRequest;
import com.civishield.backend.dto.response.GatewayResponse;
import com.civishield.backend.exception.ResourceNotFoundException;
import com.civishield.backend.mapper.GatewayMapper;
import com.civishield.backend.model.Gateway;
import com.civishield.backend.repository.GatewayRepository;
import com.civishield.backend.service.GatewayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class GatewayServiceImpl implements GatewayService {

    private final GatewayRepository gatewayRepository;

    @Override
    public GatewayResponse create(GatewayRequest request) {
        Gateway gateway = gatewayRepository.save(GatewayMapper.toEntity(request));
        log.info("Gateway created: {}", gateway.getId());
        return GatewayMapper.toResponse(gateway);
    }

    @Override
    public GatewayResponse update(String id, GatewayRequest request) {
        Gateway gateway = findGatewayOrThrow(id);
        GatewayMapper.updateEntity(gateway, request);
        return GatewayMapper.toResponse(gatewayRepository.save(gateway));
    }

    @Override
    public void delete(String id) {
        Gateway gateway = findGatewayOrThrow(id);
        gatewayRepository.delete(gateway);
        log.info("Gateway deleted: {}", id);
    }

    @Override
    public GatewayResponse getById(String id) {
        return GatewayMapper.toResponse(findGatewayOrThrow(id));
    }

    @Override
    public List<GatewayResponse> getAll() {
        return gatewayRepository.findAll().stream().map(GatewayMapper::toResponse).toList();
    }

    private Gateway findGatewayOrThrow(String id) {
        return gatewayRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Gateway", id));
    }
}
