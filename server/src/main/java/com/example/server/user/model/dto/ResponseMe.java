package com.example.server.user.model.dto;

import com.example.server.organization.model.dto.ResponseOrganization;

public record ResponseMe(
    ResponseUser user,
    ResponseOrganization organization
) {}
