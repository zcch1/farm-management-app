package com.example.server.user.model.dto;

import com.example.server.user.model.UserRole;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateUser(
    String organizationId,
    @NotBlank @Email String email,
    @NotBlank @Size(min = 3, max = 30) String password,
    @NotBlank @Size(min = 3, max = 30) String name,
    @NotNull UserRole role
) {}
