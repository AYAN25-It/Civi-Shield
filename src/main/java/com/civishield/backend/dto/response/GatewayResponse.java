package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.GatewayStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GatewayResponse {
    private String id;
    private String gatewayName;
    private String location;
    private String ipAddress;
    private GatewayStatus status;
    private List<String> connectedNodes;
    private Instant lastHeartbeat;
    private Instant createdAt;
    private Instant updatedAt;
}
