package com.riskscope.account;

import com.riskscope.answers.AnswersDto;
import com.riskscope.profile.ProfileDto;
import com.riskscope.results.ResultDtos.HistoryEntry;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AccountDtos {
    private AccountDtos() {}

    public record Export(
            Instant exportedAt,
            String username,
            Instant accountCreatedAt,
            ProfileDto profile,
            Map<String, AnswersDto> answers,
            List<HistoryEntry> results) {}

    public record DeleteAccountRequest(@NotBlank(message = "Enter your password.") String password) {}
}
