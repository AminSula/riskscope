package com.riskscope.results;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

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

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> answers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> profile;

    @Column(name = "calculated_at", nullable = false)
    // Rounded to microseconds like Postgres
    private Instant calculatedAt = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);

    protected Result() {}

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

    public Long getId() { return id; }
    public String getAssessmentKey() { return assessmentKey; }
    public int getTotal() { return total; }
    public String getTierKey() { return tierKey; }
    public String getTierLabel() { return tierLabel; }
    public Instant getCalculatedAt() { return calculatedAt; }
    public Map<String, Object> getAnswers() { return answers; }
    public Map<String, Object> getProfile() { return profile; }
}
