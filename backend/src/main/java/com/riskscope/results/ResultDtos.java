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

public final class ResultDtos {
    private ResultDtos() {}

    /** { total, tierKey, tierLabel, answers, profile } */
    public record NewResult(
            @Min(value = 0, message = "Invalid result.") @Max(value = 100, message = "Invalid result.") int total,
            @NotBlank @Pattern(regexp = "[a-zA-Z0-9-]{1,40}", message = "Invalid result.") String tierKey,
            @NotBlank @Size(max = 100) String tierLabel,
            Map<String, Object> answers,
            Map<String, Object> profile) {

        @AssertTrue(message = "Invalid result.")
        public boolean isSnapshotSmall() {
            return SmallJson.isSmall(answers) && SmallJson.isSmall(profile);
        }
    }

    public record ResultEntry(
            Long id,
            int total,
            String tierKey,
            String tierLabel,
            Instant at,
            Map<String, Object> answers,
            Map<String, Object> profile) {
        static ResultEntry from(Result r) {
            return new ResultEntry(r.getId(), r.getTotal(), r.getTierKey(), r.getTierLabel(), r.getCalculatedAt(),
                    r.getAnswers(), r.getProfile());
        }
    }

    public record HistoryEntry(Long id, String key, int total, String tierKey, String tierLabel, Instant at) {
        static HistoryEntry from(Result r) {
            return new HistoryEntry(
                    r.getId(), r.getAssessmentKey(), r.getTotal(), r.getTierKey(), r.getTierLabel(), r.getCalculatedAt());
        }
    }

    public record DiseaseLog(ResultEntry latest, List<ResultEntry> history) {}
}
