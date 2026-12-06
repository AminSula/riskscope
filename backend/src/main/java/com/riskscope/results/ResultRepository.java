package com.riskscope.results;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface ResultRepository extends JpaRepository<Result, Long> {

    // All results of one user, newest first
    List<Result> findByUserIdOrderByCalculatedAtDesc(Long userId);

    // One result, only if it belongs to this user
    Optional<Result> findByIdAndUserId(Long id, Long userId);

    @Transactional
    long deleteByUserIdAndAssessmentKey(Long userId, String assessmentKey);

    @Transactional
    long deleteByUserId(Long userId);
}
