package com.riskscope.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    // Finds a user by name (for login)
    Optional<User> findByUsername(String username);
    // Checks if a name is taken (for sign-up)
    boolean existsByUsername(String username);
}
