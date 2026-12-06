package com.riskscope.answers;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** The saved answers of one assessment for one user (one row per user + assessment). */
@Entity
@Table(name = "assessment_answers",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "assessment_key"}))
public class AssessmentAnswers {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "assessment_key", nullable = false, length = 40)
    private String assessmentKey;

    /**
     * Stored in a jsonb column. @JdbcTypeCode(SqlTypes.JSON) tells Hibernate to convert the Map
     * to JSON and back with Jackson, so in Java it is just a normal Map.
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> answers = new HashMap<>();

    @Column(nullable = false)
    private boolean calculated;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    // Empty constructor that JPA needs
    protected AssessmentAnswers() {}

    // A new, empty row for one user and check
    public AssessmentAnswers(Long userId, String assessmentKey) {
        this.userId = userId;
        this.assessmentKey = assessmentKey;
    }

    // Getters
    public String getAssessmentKey() { return assessmentKey; }
    public Map<String, Object> getAnswers() { return answers; }
    public boolean isCalculated() { return calculated; }

    // Replaces the saved answers
    public void update(Map<String, Object> answers, boolean calculated) {
        this.answers = new HashMap<>(answers);
        this.calculated = calculated;
        this.updatedAt = Instant.now();
    }
}
