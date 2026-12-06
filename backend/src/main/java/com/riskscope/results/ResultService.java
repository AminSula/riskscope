package com.riskscope.results;

import com.riskscope.results.ResultDtos.DiseaseLog;
import com.riskscope.results.ResultDtos.HistoryEntry;
import com.riskscope.results.ResultDtos.NewResult;
import com.riskscope.results.ResultDtos.ResultEntry;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResultService {

    static final int MAX_HISTORY = 10;

    private final ResultRepository results;

    public ResultService(ResultRepository results) {
        this.results = results;
    }

    // Builds the results log: { "diabetes": { latest, history }, ... }
    @Transactional(readOnly = true)
    public Map<String, DiseaseLog> log(Long userId) {
        Map<String, List<ResultEntry>> byKey = new TreeMap<>();
        for (Result r : results.findByUserIdOrderByCalculatedAtDesc(userId)) {
            List<ResultEntry> history = byKey.computeIfAbsent(r.getAssessmentKey(), k -> new ArrayList<>());
            if (history.size() < MAX_HISTORY) history.add(ResultEntry.from(r));
        }
        Map<String, DiseaseLog> log = new TreeMap<>();
        byKey.forEach((key, history) -> log.put(key, new DiseaseLog(history.get(0), history)));
        return log;
    }

    @Transactional(readOnly = true)
    public List<HistoryEntry> history(Long userId) {
        return results.findByUserIdOrderByCalculatedAtDesc(userId).stream().map(HistoryEntry::from).toList();
    }

    @Transactional
    public ResultEntry record(Long userId, String key, NewResult body) {
        Result saved = results.save(new Result(
                userId, key, body.total(), body.tierKey(), body.tierLabel(), body.answers(), body.profile()));
        return ResultEntry.from(saved);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Result result = results.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Result not found."));
        results.delete(result);
    }

    @Transactional
    public void deleteAllOf(Long userId, String key) {
        results.deleteByUserIdAndAssessmentKey(userId, key);
    }
}
