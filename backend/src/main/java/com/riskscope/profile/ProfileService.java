package com.riskscope.profile;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    // Same plausible ranges as RANGES in src/models/user-profile.ts.
    // React already treats a value outside these as "not answered", so the server stores it as null
    // (not answered) instead of rejecting the whole save.
    private static final int AGE_MIN = 18, AGE_MAX = 120;
    private static final double WEIGHT_MIN = 20, WEIGHT_MAX = 350;
    private static final double HEIGHT_MIN = 100, HEIGHT_MAX = 250;

    // A saved answer: a short key like "familyDiabetes" and a short choice value like "yes"
    private static final Pattern FACT_KEY = Pattern.compile("[a-zA-Z]{1,40}");
    private static final Pattern FACT_VALUE = Pattern.compile("[a-zA-Z0-9-]{0,40}");

    private final UserProfileRepository profiles;

    // Spring passes in the repository
    public ProfileService(UserProfileRepository profiles) {
        this.profiles = profiles;
    }

    // Loads the profile, or an empty one
    @Transactional(readOnly = true)
    public ProfileDto get(Long userId) {
        return profiles.findById(userId).map(ProfileDto::from).orElse(ProfileDto.empty());
    }

    // Saves the profile; impossible numbers are stored as "not answered"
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
        // save() inserts a new row or updates the existing one. For an entity loaded inside a
        // @Transactional method, JPA would also save the changes on its own at the end.
        return ProfileDto.from(profiles.save(profile));
    }

    // Keeps only well-formed saved answers; an empty value means "forget this answer"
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

    // The value if it is inside the range, otherwise null
    private static Integer inRange(Integer v, int min, int max) {
        return v != null && v >= min && v <= max ? v : null;
    }

    // The value if it is inside the range, otherwise null
    private static Double inRange(Double v, double min, double max) {
        return v != null && Double.isFinite(v) && v >= min && v <= max ? v : null;
    }
}
