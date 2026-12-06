package com.riskscope.common;

import java.util.Map;

/**
 * Checks that a JSON object sent by the app is small and flat enough to store:
 * a few keys, short text values, numbers, and at most one level of nested objects.
 */
public final class SmallJson {
    // Only holds the static check below; never created
    private SmallJson() {}

    /** Most keys in one object. */
    static final int MAX_KEYS = 60;
    /** Longest key or text value. */
    static final int MAX_TEXT = 100;

    // True if the map is null or small enough; nested maps are allowed one level deep
    public static boolean isSmall(Map<?, ?> map) {
        return isSmall(map, 1);
    }

    // Checks one object and, while depth allows, the objects inside it
    private static boolean isSmall(Map<?, ?> map, int depthLeft) {
        if (map == null) return true;
        if (map.size() > MAX_KEYS) return false;
        for (Map.Entry<?, ?> e : map.entrySet()) {
            if (!(e.getKey() instanceof String key) || key.length() > MAX_TEXT) return false;
            Object v = e.getValue();
            boolean ok = v == null
                    || v instanceof Number
                    || v instanceof Boolean
                    || (v instanceof String s && s.length() <= MAX_TEXT)
                    || (v instanceof Map<?, ?> inner && depthLeft > 0 && isSmall(inner, depthLeft - 1));
            if (!ok) return false;
        }
        return true;
    }
}
