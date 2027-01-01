package com.example.server.auth.model;

import com.example.server.user.model.UserRole;

public record AuthContext(
    String id,
    UserRole role
) {}
