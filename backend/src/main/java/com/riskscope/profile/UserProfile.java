package com.riskscope.profile;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private Long userId;

    private Integer age;

    @Column(nullable = false, length = 10)
    private String gender = "";

    @Column(name = "weight_kg")
    private Double weightKg;

    @Column(name = "height_cm")
    private Double heightCm;

    @Column(name = "smoking_status", nullable = false, length = 20)
    private String smokingStatus = "";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private Map<String, String> facts = new HashMap<>();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected UserProfile() {}

    public UserProfile(Long userId) {
        this.userId = userId;
    }

    public Long getUserId() { return userId; }
    public Integer getAge() { return age; }
    public String getGender() { return gender; }
    public Double getWeightKg() { return weightKg; }
    public Double getHeightCm() { return heightCm; }
    public String getSmokingStatus() { return smokingStatus; }
    public Map<String, String> getFacts() { return facts; }

    public void update(Integer age, String gender, Double weightKg, Double heightCm, String smokingStatus,
                       Map<String, String> facts) {
        this.age = age;
        this.gender = gender;
        this.weightKg = weightKg;
        this.heightCm = heightCm;
        this.smokingStatus = smokingStatus;
        this.facts = new HashMap<>(facts);
        this.updatedAt = Instant.now();
    }
}
