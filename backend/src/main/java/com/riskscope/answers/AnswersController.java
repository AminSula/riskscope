package com.riskscope.answers;

import jakarta.validation.Valid;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/answers")
public class AnswersController {

    private final AssessmentAnswersRepository repository;

    public AnswersController(AssessmentAnswersRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String, AnswersDto> getAll(@AuthenticationPrincipal Long userId) {
        Map<String, AnswersDto> result = new TreeMap<>();
        for (AssessmentAnswers a : repository.findByUserId(userId)) {
            result.put(a.getAssessmentKey(), AnswersDto.from(a));
        }
        return result;
    }

    @PutMapping("/{key}")
    @Transactional
    public AnswersDto save(@AuthenticationPrincipal Long userId,
                           @PathVariable("key") String key,
                           @Valid @RequestBody AnswersDto body) {
        AssessmentKeys.check(key);
        AssessmentAnswers row = repository.findByUserIdAndAssessmentKey(userId, key)
                .orElseGet(() -> new AssessmentAnswers(userId, key));
        row.update(body.answers(), body.calculated());
        return AnswersDto.from(repository.save(row));
    }
}
