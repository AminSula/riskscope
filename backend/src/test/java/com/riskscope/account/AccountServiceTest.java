package com.riskscope.account;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.riskscope.answers.AssessmentAnswersRepository;
import com.riskscope.profile.ProfileService;
import com.riskscope.profile.UserProfileRepository;
import com.riskscope.results.ResultRepository;
import com.riskscope.results.ResultService;
import com.riskscope.user.User;
import com.riskscope.user.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

/** AccountService with mocked repositories. */
@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock private UserRepository users;
    @Mock private UserProfileRepository profiles;
    @Mock private AssessmentAnswersRepository answers;
    @Mock private ResultRepository results;
    @Mock private ProfileService profileService;
    @Mock private ResultService resultService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    // Builds the service under test with the mocks
    private AccountService service() {
        return new AccountService(users, profiles, answers, results, profileService, resultService, encoder);
    }

    // Deleting data clears results, answers and profile, and keeps the account
    @Test
    void deleteDataClearsEverythingButTheAccount() {
        service().deleteData(3L);
        InOrder order = inOrder(results, answers, profiles);
        order.verify(results).deleteByUserId(3L);
        order.verify(answers).deleteByUserId(3L);
        order.verify(profiles).deleteById(3L);
        verify(users, never()).delete(org.mockito.ArgumentMatchers.any());
    }

    // The right password deletes the account
    @Test
    void deleteAccountWithTheRightPassword() {
        User user = new User("amin", encoder.encode("secret1"));
        when(users.findById(3L)).thenReturn(Optional.of(user));
        service().deleteAccount(3L, "secret1");
        verify(users).delete(user);
    }

    // A wrong password answers 403 and deletes nothing
    @Test
    void deleteAccountWithAWrongPassword() {
        when(users.findById(3L)).thenReturn(Optional.of(new User("amin", encoder.encode("secret1"))));
        assertThatThrownBy(() -> service().deleteAccount(3L, "nope"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Wrong password.");
        verify(users, never()).delete(org.mockito.ArgumentMatchers.any());
    }
}
