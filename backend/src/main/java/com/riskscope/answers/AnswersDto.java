package com.riskscope.answers;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

/** { "answers": { "familyHistory": "yes", "waist": 92 }, "calculated": true } */
public record AnswersDto(@NotNull(message = "answers is required.") Map<String, Object> answers, boolean calculated) {

    public static AnswersDto from(AssessmentAnswers a) {
        return new AnswersDto(a.getAnswers(), a.isCalculated());
    }
}
