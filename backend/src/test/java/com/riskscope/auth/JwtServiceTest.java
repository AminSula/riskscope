package com.riskscope.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** Plain unit test: no Spring, no database. */
class JwtServiceTest {

    private static final String SECRET = "a-test-secret-that-is-at-least-32-bytes-long";
    private final JwtService jwt = new JwtService(SECRET, 30);

    // A token we made gives back the same user id
    @Test
    void readsBackTheUserId() {
        String token = jwt.createToken(7L, "amin");
        assertThat(jwt.userIdFrom(token)).contains(7L);
    }

    // A changed token is rejected
    @Test
    void rejectsATamperedToken() {
        String token = jwt.createToken(7L, "amin");
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("A") ? "BB" : "AA");
        assertThat(jwt.userIdFrom(tampered)).isEmpty();
    }

    // A token signed with another secret is rejected
    @Test
    void rejectsATokenFromAnotherServer() {
        String other = new JwtService("another-secret-that-is-also-32-bytes-long!", 30).createToken(7L, "amin");
        assertThat(jwt.userIdFrom(other)).isEmpty();
    }

    // An expired token is rejected
    @Test
    void rejectsAnExpiredToken() {
        String expired = new JwtService(SECRET, -1).createToken(7L, "amin");
        assertThat(jwt.userIdFrom(expired)).isEmpty();
    }

    // Rubbish is rejected without an exception
    @Test
    void rejectsGarbage() {
        assertThat(jwt.userIdFrom("not-a-token")).isEmpty();
    }
}
