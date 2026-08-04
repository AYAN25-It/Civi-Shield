package com.civishield.backend.model;

import com.civishield.backend.model.enums.GatewayStatus;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "gateways")
public class Gateway {

    @Id
    private String id;

    private String gatewayName;

    private String location;

    private String ipAddress;

    private GatewayStatus status;

    @Builder.Default
    private List<String> connectedNodes = List.of();

    private Instant lastHeartbeat;

    private Instant createdAt;

    private Instant updatedAt;
}
