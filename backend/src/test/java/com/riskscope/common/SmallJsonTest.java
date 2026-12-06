package com.riskscope.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The size check for answers and profile snapshots. */
class SmallJsonTest {

    // Normal answers and a profile with its facts pass
    @Test
    void acceptsNormalAnswersAndProfile() {
        assertThat(SmallJson.isSmall(null)).isTrue();
        assertThat(SmallJson.isSmall(Map.of("waist", 92, "activity", "yes"))).isTrue();
        assertThat(SmallJson.isSmall(Map.of("age", 52, "facts", Map.of("familyHeart", "yes")))).isTrue();
    }

    // Too many keys, long texts and deep nesting are refused
    @Test
    void refusesBigOrDeepObjects() {
        Map<String, Object> many = new HashMap<>();
        for (int i = 0; i <= SmallJson.MAX_KEYS; i++) many.put("k" + i, i);
        assertThat(SmallJson.isSmall(many)).isFalse();
        assertThat(SmallJson.isSmall(Map.of("note", "x".repeat(SmallJson.MAX_TEXT + 1)))).isFalse();
        assertThat(SmallJson.isSmall(Map.of("a", Map.of("b", Map.of("c", 1))))).isFalse();
    }
}
