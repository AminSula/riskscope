package com.riskscope.auth;

import com.riskscope.auth.AuthDtos.AuthResponse;
import com.riskscope.user.User;
import com.riskscope.user.UserRepository;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    static final int MAX_PASSWORD_BYTES = 72;

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(String rawUsername, String password) {
        String username = rawUsername.trim();
        if (username.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter username and password to create an account.");
        }
        if (tooLong(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is too long.");
        }
        if (users.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists.");
        }
        User user = users.save(new User(username, passwordEncoder.encode(password)));
        return new AuthResponse(jwtService.createToken(user.getId(), username), username);
    }

    // Checks the password and returns a token
    @Transactional(readOnly = true)
    public AuthResponse login(String rawUsername, String password) {
        String username = rawUsername.trim();
        User user = users.findByUsername(username)
                .filter(u -> !tooLong(password))
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password."));
        return new AuthResponse(jwtService.createToken(user.getId(), username), username);
    }

    @Transactional(readOnly = true)
    public String usernameOf(Long userId) {
        return users.findById(userId)
                .map(User::getUsername)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }

    static boolean tooLong(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES;
    }
}
