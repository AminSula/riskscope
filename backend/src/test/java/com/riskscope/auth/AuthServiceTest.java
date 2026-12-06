package com.riskscope.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.riskscope.auth.AuthDtos.AuthResponse;
import com.riskscope.user.User;
import com.riskscope.user.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/** AuthService with a fake (mocked) user table and the real BCrypt. */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository users;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final JwtService jwt = new JwtService("a-test-secret-that-is-at-least-32-bytes-long", 30);

    // Builds the service under test with the mocks
    private AuthService service() {
        return new AuthService(users, encoder, jwt);
    }

    // A saved user with an id, as the database would return it
    private User savedUser(String username, String password) {
        User user = new User(username, encoder.encode(password));
        ReflectionTestUtils.setField(user, "id", 5L);
        return user;
    }

    // Registering trims the name, stores a hash (not the password) and returns a working token
    @Test
    void registerStoresAHashAndReturnsAToken() {
        when(users.existsByUsername("amin")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            ReflectionTestUtils.setField(u, "id", 5L);
            return u;
        });

        AuthResponse res = service().register(" amin ", "secret1");

        assertThat(res.username()).isEqualTo("amin");
        assertThat(jwt.userIdFrom(res.token())).contains(5L);
        verify(users).save(org.mockito.ArgumentMatchers.argThat(u ->
                !u.getPasswordHash().equals("secret1") && encoder.matches("secret1", u.getPasswordHash())));
    }

    // A taken username answers 409 and saves nothing
    @Test
    void registerRejectsATakenUsername() {
        when(users.existsByUsername("amin")).thenReturn(true);
        assertThatThrownBy(() -> service().register("amin", "secret1"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        verify(users, never()).save(any());
    }

    // The right password logs in
    @Test
    void loginWithTheRightPassword() {
        when(users.findByUsername("amin")).thenReturn(Optional.of(savedUser("amin", "secret1")));
        assertThat(jwt.userIdFrom(service().login("amin", "secret1").token())).contains(5L);
    }

    // A wrong password and an unknown user get the same 401
    @Test
    void loginFailsTheSameWayForWrongPasswordAndUnknownUser() {
        when(users.findByUsername("amin")).thenReturn(Optional.of(savedUser("amin", "secret1")));
        when(users.findByUsername("nobody")).thenReturn(Optional.empty());
        for (String[] attempt : new String[][] {{"amin", "wrong"}, {"nobody", "secret1"}}) {
            assertThatThrownBy(() -> service().login(attempt[0], attempt[1]))
                    .isInstanceOfSatisfying(ResponseStatusException.class, e -> {
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
                        assertThat(e.getReason()).isEqualTo("Invalid username or password.");
                    });
        }
    }

    // A password longer than BCrypt's 72 bytes is refused with a clear message (ë counts as 2 bytes)
    @Test
    void registerRejectsAPasswordOverSeventyTwoBytes() {
        String longPassword = "ë".repeat(37); // 74 bytes, only 37 letters
        assertThatThrownBy(() -> service().register("amin", longPassword))
                .isInstanceOfSatisfying(ResponseStatusException.class, e -> {
                    assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(e.getReason()).isEqualTo("Password is too long.");
                });
        verify(users, never()).save(any());
    }

    // Logging in with a too-long password is just a wrong password, not a server error
    @Test
    void loginWithATooLongPasswordIsAWrongPassword() {
        when(users.findByUsername("amin")).thenReturn(Optional.of(savedUser("amin", "secret1")));
        assertThatThrownBy(() -> service().login("amin", "x".repeat(80)))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED));
    }
}
