package com.riskscope.results;

import com.riskscope.answers.AssessmentKeys;
import com.riskscope.results.ResultDtos.DiseaseLog;
import com.riskscope.results.ResultDtos.HistoryEntry;
import com.riskscope.results.ResultDtos.NewResult;
import com.riskscope.results.ResultDtos.ResultEntry;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/results")
public class ResultsController {

    private final ResultService resultService;

    // Spring passes in the service
    public ResultsController(ResultService resultService) {
        this.resultService = resultService;
    }

    // Latest result + short history of every check
    @GetMapping
    public Map<String, DiseaseLog> log(@AuthenticationPrincipal Long userId) {
        return resultService.log(userId);
    }

    // Every result, newest first (history page)
    @GetMapping("/history")
    public List<HistoryEntry> history(@AuthenticationPrincipal Long userId) {
        return resultService.history(userId);
    }

    // Saves a new calculation (the user pressed "Calculate")
    @PostMapping("/{key}")
    @ResponseStatus(HttpStatus.CREATED)
    public ResultEntry record(@AuthenticationPrincipal Long userId,
                              @PathVariable("key") String key,
                              @Valid @RequestBody NewResult body) {
        AssessmentKeys.check(key);
        return resultService.record(userId, key, body);
    }

    // Deletes one result
    @DeleteMapping("/{id:\\d+}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable("id") Long id) {
        resultService.delete(userId, id);
    }

    // Deletes all results of one check
    @DeleteMapping("/by-key/{key}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAllOf(@AuthenticationPrincipal Long userId, @PathVariable("key") String key) {
        AssessmentKeys.check(key);
        resultService.deleteAllOf(userId, key);
    }
}
