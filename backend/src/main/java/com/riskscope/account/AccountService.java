package com.riskscope.account;

import com.riskscope.account.AccountDtos.Export;
import com.riskscope.answers.AnswersDto;
import com.riskscope.answers.AssessmentAnswers;
import com.riskscope.answers.AssessmentAnswersRepository;
import com.riskscope.profile.ProfileService;
import com.riskscope.profile.UserProfileRepository;
import com.riskscope.results.ResultRepository;
import com.riskscope.results.ResultService;
import com.riskscope.user.User;
import com.riskscope.user.UserRepository;
import java.time.Instant;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {

    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final AssessmentAnswersRepository answers;
    private final ResultRepository results;
    private final ProfileService profileService;
    private final ResultService resultService;
    private final PasswordEncoder passwordEncoder;

    public AccountService(UserRepository users, UserProfileRepository profiles, AssessmentAnswersRepository answers,
                          ResultRepository results, ProfileService profileService, ResultService resultService,
                          PasswordEncoder passwordEncoder) {
        this.users = users;
        this.profiles = profiles;
        this.answers = answers;
        this.results = results;
        this.profileService = profileService;
        this.resultService = resultService;
        this.passwordEncoder = passwordEncoder;
    }

    // Collect user data
    @Transactional(readOnly = true)
    public Export export(Long userId) {
        User user = findUser(userId);
        Map<String, AnswersDto> savedAnswers = new TreeMap<>();
        for (AssessmentAnswers a : answers.findByUserId(userId)) {
            savedAnswers.put(a.getAssessmentKey(), AnswersDto.from(a));
        }
        return new Export(Instant.now(), user.getUsername(), user.getCreatedAt(),
                profileService.get(userId), savedAnswers, resultService.history(userId));
    }

    @Transactional
    public void deleteData(Long userId) {
        results.deleteByUserId(userId);
        answers.deleteByUserId(userId);
        profiles.deleteById(userId);
    }

    @Transactional
    public void deleteAccount(Long userId, String password) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Wrong password.");
        }
        users.delete(user);
    }

    private User findUser(Long userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }
}
