package com.example.server.common.model.dto;

import java.util.List;

public record ResponsePage<T>(
    int page,
    int size,
    int totalPages,
    int totalRows,
    List<T> rows
) {}
