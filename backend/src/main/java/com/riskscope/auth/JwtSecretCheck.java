package com.riskscope.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;

@Component
public class JwtSecretCheck {

    private static final Logger log = LoggerFactory.getLogger(JwtSecretCheck.class);

    static final String DEV_PREFIX = "dev-only-";

    private final String secret;
    private final Environment environment;

    public JwtSecretCheck(@Value("${riskscope.jwt.secret}") String secret, Environment environment) {
        this.secret = secret;
        this.environment = environment;
    }

    // Refuses to start in prod with the dev secret
    @EventListener(ApplicationReadyEvent.class)
    public void check() {
        if (!secret.startsWith(DEV_PREFIX)) return;
        if (environment.acceptsProfiles(Profiles.of("prod"))) {
            throw new IllegalStateException("Set the JWT_SECRET environment variable before running in production.");
        }
        log.warn("Using the development JWT secret. Set JWT_SECRET before putting RiskScope online.");
    }
}
