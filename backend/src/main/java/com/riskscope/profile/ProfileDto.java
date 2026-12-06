package com.riskscope.profile;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;

/** { "age": 34, "gender": "male", "weightKg": 80, "heightCm": 180, "smokingStatus": "never",
 *   "facts": { "familyDiabetes": "yes" } } */
public record ProfileDto(
        Integer age,
        @Pattern(regexp = "|male|female", message = "Unknown gender.") String gender,
        Double weightKg,
        Double heightCm,
        @Pattern(regexp = "|never|quit-long|quit-recent|current", message = "Unknown smoking status.")
        String smokingStatus,
        @Size(max = 30, message = "Too many saved answers.") Map<String, String> facts) {

    public static ProfileDto empty() {
        return new ProfileDto(null, "", null, null, "", Map.of());
    }

    public static ProfileDto from(UserProfile p) {
        return new ProfileDto(p.getAge(), p.getGender(), p.getWeightKg(), p.getHeightCm(), p.getSmokingStatus(),
                p.getFacts() == null ? Map.of() : Map.copyOf(p.getFacts()));
    }
}
