package com.riskscope.answers;

import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Assessment keys come from the URL (/api/answers/diabetes). The list of assessments lives in
 * React (src/assessments), so the server only checks the key *looks* like one: lowercase letters,
 * digits and dashes. New assessments then work without a backend change.
 */
public final class AssessmentKeys {
    private static final Pattern VALID = Pattern.compile("[a-z0-9-]{1,40}");

    // Only has a static method; never created
    private AssessmentKeys() {}

    // Answers 400 if the key does not look like a check name
    public static void check(String key) {
        if (!VALID.matcher(key).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown assessment.");
        }
    }
}
