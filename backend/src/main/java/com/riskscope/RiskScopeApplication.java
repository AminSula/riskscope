package com.riskscope;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// UserDetailsServiceAutoConfiguration is excluded because we check logins ourselves (AuthService).
// Without this, Spring Boot would create a demo user and print a random password at startup.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class RiskScopeApplication {
    // Starts the server (http://localhost:8080)
    public static void main(String[] args) {
        SpringApplication.run(RiskScopeApplication.class, args);
    }
}
