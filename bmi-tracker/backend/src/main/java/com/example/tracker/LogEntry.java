package com.example.tracker;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** One body check-in (weight and height) for a day. Each object is one row in the log_entries table. */
@Entity
@Table(name = "log_entries",
        // each user can have only one entry per day
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "log_date"}))
public class LogEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Many entries belong to one user
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    @JsonIgnore // never send user details with an entry
    private AppUser user;

    @NotNull(message = "Date is required")
    @PastOrPresent(message = "Date cannot be in the future")
    @Column(nullable = false)
    private LocalDate logDate;

    @NotNull(message = "Height is required")
    @Min(value = 100, message = "Height must be at least 100 cm")
    @Max(value = 250, message = "Height must be at most 250 cm")
    @Column(nullable = false)
    private Double heightCm;

    @NotNull(message = "Weight is required")
    @Min(value = 30, message = "Weight must be at least 30 kg")
    @Max(value = 300, message = "Weight must be at most 300 kg")
    @Column(nullable = false)
    private Double weightKg;

    @NotNull(message = "Age is required")
    @Min(value = 18, message = "Age must be at least 18")
    @Max(value = 100, message = "Age must be at most 100")
    @Column(nullable = false)
    private Integer age;

    @NotNull(message = "Gender is required")
    @Pattern(regexp = "MALE|FEMALE", message = "Gender must be MALE or FEMALE")
    @Column(nullable = false, length = 6)
    private String gender;

    @Size(max = 200, message = "Note must be 200 characters or less")
    @Column(length = 200)
    private String note;

    // ----- Calculated values: sent to React, but not stored in the database -----

    /** BMI = weight (kg) / height (m) squared, rounded to 1 decimal. */
    public double getBmi() {
        double heightM = heightCm / 100;
        return Math.round(weightKg / (heightM * heightM) * 10) / 10.0;
    }

    public String getCategory() {
        double bmi = getBmi();
        if (bmi < 18.5) return "Underweight";
        if (bmi < 25) return "Normal";
        if (bmi < 30) return "Overweight";
        return "Obese";
    }

    /** Estimated daily need: Mifflin-St Jeor formula x 1.2 (little exercise). */
    public long getCaloriesNeeded() {
        double base = 10 * weightKg + 6.25 * heightCm - 5 * age;
        base += gender.equals("MALE") ? 5 : -161;
        return Math.round(base * 1.2);
    }

    // ----- Getters and setters -----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }

    public LocalDate getLogDate() { return logDate; }
    public void setLogDate(LocalDate logDate) { this.logDate = logDate; }

    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }

    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
