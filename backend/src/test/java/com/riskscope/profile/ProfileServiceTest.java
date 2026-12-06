package com.riskscope.profile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** ProfileService with a mocked repository. */
@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {

    @Mock
    private UserProfileRepository profiles;

    // A user without a saved profile gets an empty one
    @Test
    void emptyProfileWhenNothingSaved() {
        when(profiles.findById(1L)).thenReturn(Optional.empty());
        assertThat(new ProfileService(profiles).get(1L)).isEqualTo(ProfileDto.empty());
    }

    // Values in range are kept; impossible ones are stored as "not answered"
    @Test
    void savesValuesInRangeAndDropsImpossibleOnes() {
        when(profiles.findById(1L)).thenReturn(Optional.empty());
        when(profiles.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        ProfileDto saved = new ProfileService(profiles)
                .save(1L, new ProfileDto(900, "male", 80.5, 20.0, "never", Map.of()));

        assertThat(saved.age()).isNull();
        assertThat(saved.gender()).isEqualTo("male");
        assertThat(saved.weightKg()).isEqualTo(80.5);
        assertThat(saved.heightCm()).isNull();
        assertThat(saved.smokingStatus()).isEqualTo("never");
    }

    // Missing choice fields become "" like in React
    @Test
    void nullChoicesBecomeEmptyStrings() {
        when(profiles.findById(1L)).thenReturn(Optional.empty());
        when(profiles.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        ProfileDto saved = new ProfileService(profiles).save(1L, new ProfileDto(40, null, null, null, null, null));

        assertThat(saved.gender()).isEmpty();
        assertThat(saved.smokingStatus()).isEmpty();
    }

    // Saved answers are kept, broken ones and empty values are dropped
    @Test
    void keepsOnlyWellFormedFacts() {
        when(profiles.findById(1L)).thenReturn(Optional.empty());
        when(profiles.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        ProfileDto saved = new ProfileService(profiles).save(1L, new ProfileDto(40, "", null, null, "",
                Map.of("familyDiabetes", "yes", "ethnicity", "", "bad key!", "x", "birthplace", "<script>")));

        assertThat(saved.facts()).containsOnly(Map.entry("familyDiabetes", "yes"));
    }
}
