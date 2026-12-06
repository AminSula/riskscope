package com.riskscope.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank(message = "Enter username and password.") String username,
            @NotBlank(message = "Enter username and password.") String password) {}

    public record RegisterRequest(
            @NotBlank(message = "Enter username and password to create an account.")
            @Size(max = 50, message = "Username can be at most 50 characters.")
            String username,
            @NotBlank(message = "Enter username and password to create an account.")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters.")
            String password) {}

    public record AuthResponse(String token, String username) {}

    public record MeResponse(String username) {}
}
