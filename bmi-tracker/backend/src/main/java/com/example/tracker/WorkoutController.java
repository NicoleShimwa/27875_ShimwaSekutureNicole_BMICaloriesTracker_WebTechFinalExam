package com.example.tracker;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/workouts")
@CrossOrigin(origins = "http://localhost:5173")
public class WorkoutController {

    private final WorkoutRepository repository;
    private final AuthService auth;

    public WorkoutController(WorkoutRepository repository, AuthService auth) {
        this.repository = repository;
        this.auth = auth;
    }

    @GetMapping
    public List<Workout> getAll(
            @RequestHeader(value = "Authorization", required = false) String header) {
        return repository.findByUserOrderByLogDateDescIdDesc(auth.requireUser(header));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Workout create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @Valid @RequestBody Workout workout) {
        workout.setUser(auth.requireUser(header));
        workout.setId(null);
        return repository.save(workout);
    }

    @PutMapping("/{id}")
    public Workout update(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id,
            @Valid @RequestBody Workout workout) {
        AppUser user = auth.requireUser(header);
        find(id, user); // 404 if it is not this user's record
        workout.setId(id);
        workout.setUser(user);
        return repository.save(workout);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id) {
        repository.delete(find(id, auth.requireUser(header)));
    }

    private Workout find(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Workout not found"));
    }
}
