package com.riskscope.results;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

/** Spring Data writes the SQL from the method names. */
public interface ResultRepository extends JpaRepository<Result, Long> {

    // All results of one user, newest first
    List<Result> findByUserIdOrderByCalculatedAtDesc(Long userId);

    // One result, only if it belongs to this user
    Optional<Result> findByIdAndUserId(Long id, Long userId);

    // Deletes every result of one check
    @Transactional
    long deleteByUserIdAndAssessmentKey(Long userId, String assessmentKey);

    // Deletes every result of a user
    @Transactional
    long deleteByUserId(Long userId);
}
