package com.example.server.user.model.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateUser(
    @NotBlank @Size(min = 16, max = 16) String organizationId,
    @NotBlank @Email String email,
    @NotBlank @Size(min = 3, max = 30) String password,
    @NotBlank @Size(min = 3, max = 30) String name
) {}
