package com.riskscope.answers;

import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class AssessmentKeys {
    private static final Pattern VALID = Pattern.compile("[a-z0-9-]{1,40}");

    private AssessmentKeys() {}

    public static void check(String key) {
        if (!VALID.matcher(key).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown assessment.");
        }
    }
}
