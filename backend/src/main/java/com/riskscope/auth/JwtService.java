package com.riskscope.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Creates and checks JWTs (JSON Web Tokens).
 *
 * A JWT is a small signed string. Ours says "this is user 7, called amin, valid until <date>".
 * Only the server knows the secret, so nobody can change the user id inside without breaking the
 * signature. That's why the server can trust it without storing it anywhere.
 */
@Service
public class JwtService {

    private final SecretKey key;
    private final Duration validFor;

    // Reads the secret and how long tokens last from application.properties
    public JwtService(
            @Value("${riskscope.jwt.secret}") String secret,
            @Value("${riskscope.jwt.valid-days}") long validDays) {
        // HMAC-SHA256 needs a key of at least 32 bytes; Keys.hmacShaKeyFor throws if it's shorter.
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.validFor = Duration.ofDays(validDays);
    }

    // Makes a signed token for this user
    public String createToken(Long userId, String username) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId.toString())
                .claim("username", username)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(validFor)))
                .signWith(key)
                .compact();
    }

    /** The user id inside a valid token, or empty if the token is fake, changed or expired. */
    public Optional<Long> userIdFrom(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return Optional.of(Long.valueOf(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
