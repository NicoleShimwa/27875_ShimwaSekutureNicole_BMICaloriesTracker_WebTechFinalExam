package com.example.tracker;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {

    List<Workout> findByUserOrderByLogDateDescIdDesc(AppUser user); // newest first

    Optional<Workout> findByIdAndUser(Long id, AppUser user);
}
