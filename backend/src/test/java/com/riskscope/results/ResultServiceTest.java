package com.riskscope.results;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.riskscope.results.ResultDtos.DiseaseLog;
import com.riskscope.results.ResultDtos.NewResult;
import com.riskscope.results.ResultDtos.ResultEntry;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/** ResultService with a mocked results table. */
@ExtendWith(MockitoExtension.class)
class ResultServiceTest {

    @Mock
    private ResultRepository results;

    // A stored result with an id and a time, as the database would return it
    private static Result row(long id, String key, int total, String at) {
        Result r = new Result(1L, key, total, "low", "Low", null, null);
        ReflectionTestUtils.setField(r, "id", id);
        ReflectionTestUtils.setField(r, "calculatedAt", Instant.parse(at));
        return r;
    }

    // The log groups results per check, newest first, and the newest one is "latest"
    @Test
    void logHasTheNewestResultOfEachCheckAsLatest() {
        when(results.findByUserIdOrderByCalculatedAtDesc(1L)).thenReturn(List.of(
                row(3, "heart", 24, "2026-12-03T10:00:00Z"),
                row(2, "diabetes", 12, "2026-12-02T10:00:00Z"),
                row(1, "heart", 22, "2026-12-01T10:00:00Z")));

        Map<String, DiseaseLog> log = new ResultService(results).log(1L);

        assertThat(log.get("heart").latest().id()).isEqualTo(3L);
        assertThat(log.get("heart").history()).extracting(ResultEntry::total).containsExactly(24, 22);
        assertThat(log.get("diabetes").latest().total()).isEqualTo(12);
    }

    // Only the newest 10 results of a check are in the log
    @Test
    void logKeepsTenPerCheck() {
        List<Result> rows = new ArrayList<>();
        for (int i = 0; i < 12; i++) rows.add(row(20 - i, "sleep", i, "2026-12-01T10:00:00Z"));
        when(results.findByUserIdOrderByCalculatedAtDesc(1L)).thenReturn(rows);

        assertThat(new ResultService(results).log(1L).get("sleep").history()).hasSize(ResultService.MAX_HISTORY);
    }

    // A new result keeps the answers and profile it was based on
    @Test
    void recordStoresTheSnapshot() {
        when(results.save(any(Result.class))).thenAnswer(inv -> inv.getArgument(0));
        Map<String, Object> answers = Map.of("waist", 92);
        Map<String, Object> profile = Map.of("age", 52);

        ResultEntry saved = new ResultService(results)
                .record(1L, "diabetes", new NewResult(12, "moderate", "Moderate", answers, profile));

        assertThat(saved.answers()).isEqualTo(answers);
        assertThat(saved.profile()).isEqualTo(profile);
    }

    // Someone else's result (or a missing one) answers 404 and nothing is deleted
    @Test
    void deleteOnlyDeletesYourOwnResult() {
        when(results.findByIdAndUserId(9L, 1L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> new ResultService(results).delete(1L, 9L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
        verify(results, never()).delete(any());
    }
}
