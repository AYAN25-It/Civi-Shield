package com.civishield.backend.dto.response;

import com.civishield.backend.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String userId;

    private String fullName;

    private String email;

    private String phoneNumber;

    private Role role;

    private String accessToken;

    private String refreshToken;

    private String tokenType;
}
