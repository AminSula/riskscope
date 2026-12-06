package com.riskscope.results;

import com.riskscope.common.SmallJson;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Same shapes as src/models/results-log.ts. */
public final class ResultDtos {
    // Only holds the records below; never created
    private ResultDtos() {}

    /**
     * What React sends: { total, tierKey, tierLabel, answers, profile }.
     * answers and profile are what the score was based on, so the result page can show them later.
     */
    public record NewResult(
            @Min(value = 0, message = "Invalid result.") @Max(value = 100, message = "Invalid result.") int total,
            @NotBlank @Pattern(regexp = "[a-zA-Z0-9-]{1,40}", message = "Invalid result.") String tierKey,
            @NotBlank @Size(max = 100) String tierLabel,
            Map<String, Object> answers,
            Map<String, Object> profile) {

        /** Rejects snapshots that are too big or too deeply nested. */
        @AssertTrue(message = "Invalid result.")
        public boolean isSnapshotSmall() {
            return SmallJson.isSmall(answers) && SmallJson.isSmall(profile);
        }
    }

    /** ResultEntry: { id, total, tierKey, tierLabel, at, answers, profile } where at is an ISO timestamp. */
    public record ResultEntry(
            Long id,
            int total,
            String tierKey,
            String tierLabel,
            Instant at,
            Map<String, Object> answers,
            Map<String, Object> profile) {
        // Builds the JSON shape from a database row
        static ResultEntry from(Result r) {
            return new ResultEntry(r.getId(), r.getTotal(), r.getTierKey(), r.getTierLabel(), r.getCalculatedAt(),
                    r.getAnswers(), r.getProfile());
        }
    }

    /** One row of the history page: like ResultEntry, plus which check it belongs to. */
    public record HistoryEntry(Long id, String key, int total, String tierKey, String tierLabel, Instant at) {
        // Builds the JSON shape from a database row
        static HistoryEntry from(Result r) {
            return new HistoryEntry(
                    r.getId(), r.getAssessmentKey(), r.getTotal(), r.getTierKey(), r.getTierLabel(), r.getCalculatedAt());
        }
    }

    /** DiseaseLog: { latest, history } */
    public record DiseaseLog(ResultEntry latest, List<ResultEntry> history) {}
}
