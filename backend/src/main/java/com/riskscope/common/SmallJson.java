package com.riskscope.common;

import java.util.Map;

public final class SmallJson {
    private SmallJson() {}

    static final int MAX_KEYS = 60;
    static final int MAX_TEXT = 100;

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
