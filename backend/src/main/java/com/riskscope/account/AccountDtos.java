package com.riskscope.account;

import com.riskscope.answers.AnswersDto;
import com.riskscope.profile.ProfileDto;
import com.riskscope.results.ResultDtos.HistoryEntry;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Request and response bodies for /api/account. */
public final class AccountDtos {
    // Only holds the records below; never created
    private AccountDtos() {}

    /** Everything stored about the user, as one JSON file. */
    public record Export(
            Instant exportedAt,
            String username,
            Instant accountCreatedAt,
            ProfileDto profile,
            Map<String, AnswersDto> answers,
            List<HistoryEntry> results) {}

    /** Deleting the account asks for the password again, so nobody can do it from an unlocked screen by accident. */
    public record DeleteAccountRequest(@NotBlank(message = "Enter your password.") String password) {}
}
