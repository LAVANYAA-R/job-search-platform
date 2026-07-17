package com.jobsearch.auth.dto;

import com.jobsearch.auth.Role;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(String fullName, String email, String password, Role role) {}
    public record LoginRequest(String email, String password) {}
    public record AuthResponse(String token, String userId, String fullName, String email, Role role) {}
}
