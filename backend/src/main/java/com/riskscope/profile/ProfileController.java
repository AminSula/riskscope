package com.riskscope.profile;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Always the signed-in user's profile: the user id comes from the token, never from the URL. */
@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    // Spring passes in the service
    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    // Returns the user's profile
    @GetMapping
    public ProfileDto get(@AuthenticationPrincipal Long userId) {
        return profileService.get(userId);
    }

    // Saves the user's profile
    @PutMapping
    public ProfileDto save(@AuthenticationPrincipal Long userId, @Valid @RequestBody ProfileDto body) {
        return profileService.save(userId, body);
    }
}
