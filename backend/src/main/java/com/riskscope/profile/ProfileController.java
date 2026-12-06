package com.riskscope.profile;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ProfileDto get(@AuthenticationPrincipal Long userId) {
        return profileService.get(userId);
    }

    @PutMapping
    public ProfileDto save(@AuthenticationPrincipal Long userId, @Valid @RequestBody ProfileDto body) {
        return profileService.save(userId, body);
    }
}
