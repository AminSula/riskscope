package com.riskscope.auth;

import com.riskscope.auth.AuthDtos.AuthResponse;
import com.riskscope.auth.AuthDtos.LoginRequest;
import com.riskscope.auth.AuthDtos.MeResponse;
import com.riskscope.auth.AuthDtos.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    // Spring passes in the service
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Creates an account and logs in
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest body) {
        return authService.register(body.username(), body.password());
    }

    // Checks the user and logs in
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest body) {
        return authService.login(body.username(), body.password());
    }

    /** React calls this on startup to check that the saved token still works. */
    @GetMapping("/me")
    public MeResponse me(@AuthenticationPrincipal Long userId) {
        return new MeResponse(authService.usernameOf(userId));
    }
}
