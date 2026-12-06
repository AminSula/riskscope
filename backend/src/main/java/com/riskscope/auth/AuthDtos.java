package com.riskscope.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Request and response bodies for /api/auth. Java records are perfect for DTOs: fields + getters, nothing else. */
public final class AuthDtos {
    // Only holds the records below; never created
    private AuthDtos() {}

    // What the login form sends
    public record LoginRequest(
            @NotBlank(message = "Enter username and password.") String username,
            @NotBlank(message = "Enter username and password.") String password) {}

    // What the "create account" form sends
    public record RegisterRequest(
            @NotBlank(message = "Enter username and password to create an account.")
            @Size(max = 50, message = "Username can be at most 50 characters.")
            String username,
            @NotBlank(message = "Enter username and password to create an account.")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters.")
            String password) {}

    // The token React keeps, and the username to show
    public record AuthResponse(String token, String username) {}

    // Who the token belongs to
    public record MeResponse(String username) {}
}
