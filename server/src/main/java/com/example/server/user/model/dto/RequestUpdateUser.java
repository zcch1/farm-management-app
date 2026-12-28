package com.example.server.user.model.dto;

import com.example.server.user.model.UserRole;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record RequestUpdateUser(
    // @Size (min = 16, max = 16) String organizationId,
    @Email String email,
    @Size(min = 3, max = 30) String name,
    UserRole role
) {}
