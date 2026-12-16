package com.example.tracker;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/goal")
@CrossOrigin(origins = "http://localhost:5173")
public class GoalController {

    private final GoalRepository repository;
    private final AuthService auth;

    public GoalController(GoalRepository repository, AuthService auth) {
        this.repository = repository;
        this.auth = auth;
    }

    // Returns the goal, or 204 (no content) if none is set
    @GetMapping
    public ResponseEntity<Goal> get(
            @RequestHeader(value = "Authorization", required = false) String header) {
        Goal goal = repository.findByUser(auth.requireUser(header)).orElse(null);
        return goal == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(goal);
    }

    // Creates the goal the first time, updates it after that
    @PutMapping
    public Goal save(
            @RequestHeader(value = "Authorization", required = false) String header,
            @Valid @RequestBody Goal goal) {
        AppUser user = auth.requireUser(header);
        goal.setId(repository.findByUser(user).map(Goal::getId).orElse(null));
        goal.setUser(user);
        return repository.save(goal);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @RequestHeader(value = "Authorization", required = false) String header) {
        repository.findByUser(auth.requireUser(header)).ifPresent(repository::delete);
    }
}
