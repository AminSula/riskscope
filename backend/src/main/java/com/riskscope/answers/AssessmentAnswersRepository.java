package com.riskscope.answers;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface AssessmentAnswersRepository extends JpaRepository<AssessmentAnswers, Long> {

    // All saved answers of one user
    List<AssessmentAnswers> findByUserId(Long userId);

    // The saved answers of one check
    Optional<AssessmentAnswers> findByUserIdAndAssessmentKey(Long userId, String assessmentKey);

    // Deletes every saved answer of a user
    @Transactional
    long deleteByUserId(Long userId);
}
