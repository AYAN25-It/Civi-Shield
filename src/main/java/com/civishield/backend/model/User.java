package com.civishield.backend.model;

import com.civishield.backend.model.enums.Role;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String fullName;

    private String phoneNumber;

    /** BCrypt-hashed password. Never expose via DTO. */
    private String password;

    private Role role;

    private boolean enabled;

    private String resetPasswordToken;

    private Instant resetPasswordTokenExpiry;

    @CreatedDate
    private Instant createdAt;

    private Instant updatedAt;
}
