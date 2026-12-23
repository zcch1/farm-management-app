package com.example.server.organization.model.dto;

import java.time.Instant;

public record ResponseOrganization(
    String id,
    String name,
    String location,
    Instant createdAt
) {}