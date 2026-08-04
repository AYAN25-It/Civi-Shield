package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private String id;

    private String fullName;

    private String email;

    private String phoneNumber;

    private Role role;

    private boolean enabled;

    private Instant createdAt;
}
