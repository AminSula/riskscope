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

    /** BCrypt only reads the first 72 bytes of a password (letters like ë take 2 bytes). */
    static final int MAX_PASSWORD_BYTES = 72;

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // Spring passes in the repository, the password hasher and the token service
    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Saves a new user with a hashed password and returns a token
    @Transactional
    public AuthResponse register(String rawUsername, String password) {
        String username = rawUsername.trim(); // "amin " and "amin" are the same account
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
        // Same message for "no such user" and "wrong password", so nobody can find out which usernames exist.
        User user = users.findByUsername(username)
                .filter(u -> !tooLong(password))
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password."));
        return new AuthResponse(jwtService.createToken(user.getId(), username), username);
    }

    // The username of a token's user, or 401 if the account is gone
    @Transactional(readOnly = true)
    public String usernameOf(Long userId) {
        // The token can outlive the account (e.g. the database was reset), so check it still exists.
        return users.findById(userId)
                .map(User::getUsername)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }

    // True if BCrypt can't take this password
    static boolean tooLong(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES;
    }
}
