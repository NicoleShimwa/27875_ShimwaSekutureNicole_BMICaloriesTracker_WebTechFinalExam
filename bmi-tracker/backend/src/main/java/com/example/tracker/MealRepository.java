package com.example.tracker;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MealRepository extends JpaRepository<Meal, Long> {

    List<Meal> findByUserOrderByLogDateDescIdDesc(AppUser user); // newest first

    Optional<Meal> findByIdAndUser(Long id, AppUser user);
}
