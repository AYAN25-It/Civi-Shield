package com.civishield.backend.dto.request;

import com.civishield.backend.model.enums.GatewayStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GatewayRequest {

    @NotBlank(message = "Gateway name is required")
    private String gatewayName;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "IP address is required")
    private String ipAddress;

    private GatewayStatus status;
}
