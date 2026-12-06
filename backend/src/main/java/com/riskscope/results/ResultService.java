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

    /** Same as MAX_HISTORY_PER_DISEASE in React. The database keeps everything; the log returns the newest 10. */
    static final int MAX_HISTORY = 10;

    private final ResultRepository results;

    // Spring passes in the repository
    public ResultService(ResultRepository results) {
        this.results = results;
    }

    // Builds the results log: { "diabetes": { latest, history }, ... }
    @Transactional(readOnly = true)
    public Map<String, DiseaseLog> log(Long userId) {
        // Rows come newest first, so the first row we see for each assessment is its latest.
        Map<String, List<ResultEntry>> byKey = new TreeMap<>();
        for (Result r : results.findByUserIdOrderByCalculatedAtDesc(userId)) {
            List<ResultEntry> history = byKey.computeIfAbsent(r.getAssessmentKey(), k -> new ArrayList<>());
            if (history.size() < MAX_HISTORY) history.add(ResultEntry.from(r));
        }
        Map<String, DiseaseLog> log = new TreeMap<>();
        byKey.forEach((key, history) -> log.put(key, new DiseaseLog(history.get(0), history)));
        return log;
    }

    // Every result of every check, newest first (for the history page)
    @Transactional(readOnly = true)
    public List<HistoryEntry> history(Long userId) {
        return results.findByUserIdOrderByCalculatedAtDesc(userId).stream().map(HistoryEntry::from).toList();
    }

    // Saves a new calculation
    @Transactional
    public ResultEntry record(Long userId, String key, NewResult body) {
        Result saved = results.save(new Result(
                userId, key, body.total(), body.tierKey(), body.tierLabel(), body.answers(), body.profile()));
        return ResultEntry.from(saved);
    }

    // Deletes one result, if it belongs to this user
    @Transactional
    public void delete(Long userId, Long id) {
        Result result = results.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Result not found."));
        results.delete(result);
    }

    // Deletes all results of one check
    @Transactional
    public void deleteAllOf(Long userId, String key) {
        results.deleteByUserIdAndAssessmentKey(userId, key);
    }
}
