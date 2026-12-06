package com.riskscope.profile;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    // Same ranges as React; values outside them are saved as null
    private static final int AGE_MIN = 18, AGE_MAX = 120;
    private static final double WEIGHT_MIN = 20, WEIGHT_MAX = 350;
    private static final double HEIGHT_MIN = 100, HEIGHT_MAX = 250;

    private static final Pattern FACT_KEY = Pattern.compile("[a-zA-Z]{1,40}");
    private static final Pattern FACT_VALUE = Pattern.compile("[a-zA-Z0-9-]{0,40}");

    private final UserProfileRepository profiles;

    public ProfileService(UserProfileRepository profiles) {
        this.profiles = profiles;
    }

    @Transactional(readOnly = true)
    public ProfileDto get(Long userId) {
        return profiles.findById(userId).map(ProfileDto::from).orElse(ProfileDto.empty());
    }

    // Saves the profile; impossible numbers become "not answered"
    @Transactional
    public ProfileDto save(Long userId, ProfileDto dto) {
        UserProfile profile = profiles.findById(userId).orElseGet(() -> new UserProfile(userId));
        profile.update(
                inRange(dto.age(), AGE_MIN, AGE_MAX),
                dto.gender() == null ? "" : dto.gender(),
                inRange(dto.weightKg(), WEIGHT_MIN, WEIGHT_MAX),
                inRange(dto.heightCm(), HEIGHT_MIN, HEIGHT_MAX),
                dto.smokingStatus() == null ? "" : dto.smokingStatus(),
                cleanFacts(dto.facts()));
        return ProfileDto.from(profiles.save(profile));
    }

    // Keeps only valid facts; an empty value forgets the answer
    static Map<String, String> cleanFacts(Map<String, String> facts) {
        Map<String, String> clean = new HashMap<>();
        if (facts == null) return clean;
        facts.forEach((key, value) -> {
            if (key != null && value != null && !value.isEmpty()
                    && FACT_KEY.matcher(key).matches() && FACT_VALUE.matcher(value).matches()) {
                clean.put(key, value);
            }
        });
        return clean;
    }

    private static Integer inRange(Integer v, int min, int max) {
        return v != null && v >= min && v <= max ? v : null;
    }

    private static Double inRange(Double v, double min, double max) {
        return v != null && Double.isFinite(v) && v >= min && v <= max ? v : null;
    }
}
