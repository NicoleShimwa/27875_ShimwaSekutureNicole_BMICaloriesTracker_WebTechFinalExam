package com.example.tracker;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** The user's target. Each user has at most one. */
@Entity
@Table(name = "goals")
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", unique = true)
    @JsonIgnore
    private AppUser user;

    @NotNull(message = "Target weight is required")
    @Min(value = 30, message = "Target weight must be at least 30")
    @Max(value = 300, message = "Target weight must be at most 300")
    @Column(nullable = false)
    private Double targetWeight;

    @NotNull(message = "Daily calories is required")
    @Min(value = 1000, message = "Daily calories must be at least 1000")
    @Max(value = 6000, message = "Daily calories must be at most 6000")
    @Column(nullable = false)
    private Integer dailyCalories;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }

    public Double getTargetWeight() { return targetWeight; }
    public void setTargetWeight(Double targetWeight) { this.targetWeight = targetWeight; }

    public Integer getDailyCalories() { return dailyCalories; }
    public void setDailyCalories(Integer dailyCalories) { this.dailyCalories = dailyCalories; }
}
