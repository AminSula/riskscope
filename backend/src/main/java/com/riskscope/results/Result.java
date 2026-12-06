package com.riskscope.results;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** One press of "See my result" on one check. Saved results are never changed, only added or deleted. */
@Entity
@Table(name = "results")
public class Result {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "assessment_key", nullable = false, length = 40)
    private String assessmentKey;

    @Column(nullable = false)
    private int total;

    @Column(name = "tier_key", nullable = false, length = 40)
    private String tierKey;

    @Column(name = "tier_label", nullable = false, length = 100)
    private String tierLabel;

    /** The answers this result was based on (null for results saved before snapshots existed). */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> answers;

    /** The profile this result was based on (null for older results). */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> profile;

    @Column(name = "calculated_at", nullable = false)
    // Postgres keeps microseconds, so round now() the same way: the time we return equals the time stored.
    private Instant calculatedAt = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);

    // Empty constructor that JPA needs
    protected Result() {}

    // A new result, stamped with the current time
    public Result(Long userId, String assessmentKey, int total, String tierKey, String tierLabel,
                  Map<String, Object> answers, Map<String, Object> profile) {
        this.userId = userId;
        this.assessmentKey = assessmentKey;
        this.total = total;
        this.tierKey = tierKey;
        this.tierLabel = tierLabel;
        this.answers = answers;
        this.profile = profile;
    }

    // Getters
    public Long getId() { return id; }
    public String getAssessmentKey() { return assessmentKey; }
    public int getTotal() { return total; }
    public String getTierKey() { return tierKey; }
    public String getTierLabel() { return tierLabel; }
    public Instant getCalculatedAt() { return calculatedAt; }
    public Map<String, Object> getAnswers() { return answers; }
    public Map<String, Object> getProfile() { return profile; }
}
