package com.example.server.auth.model;

import java.time.Instant;

import com.example.server.utils.RandomId;

public class Session {
    private String id;
    private String userId;
    private Instant createdAt;
    private Instant expiredAt;

    public Session(String userId) {
        // PERF: why this is weak entropy? What do I do then?
        this.id = RandomId.get16();
        this.userId = userId;
    }

    public String getId() {
        return id;
    }
    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }
    public void setUserId(String userId) {
        this.userId = userId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getExpiredAt() {
        return expiredAt;
    }
    public void setExpiredAt(Instant expiredAt) {
        this.expiredAt = expiredAt;
    }
}
