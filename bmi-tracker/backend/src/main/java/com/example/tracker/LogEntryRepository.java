package com.example.tracker;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/** Spring writes the database code: save, findById, deleteById and more. */
public interface LogEntryRepository extends JpaRepository<LogEntry, Long> {

    // Spring builds the queries from the method names
    List<LogEntry> findByUserOrderByLogDateAsc(AppUser user);

    Optional<LogEntry> findByIdAndUser(Long id, AppUser user);
}
