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
@RequestMapping("/api/meals")
@CrossOrigin(origins = "http://localhost:5173")
public class MealController {

    private final MealRepository repository;
    private final AuthService auth;

    public MealController(MealRepository repository, AuthService auth) {
        this.repository = repository;
        this.auth = auth;
    }

    @GetMapping
    public List<Meal> getAll(
            @RequestHeader(value = "Authorization", required = false) String header) {
        return repository.findByUserOrderByLogDateDescIdDesc(auth.requireUser(header));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Meal create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @Valid @RequestBody Meal meal) {
        meal.setUser(auth.requireUser(header));
        meal.setId(null);
        return repository.save(meal);
    }

    @PutMapping("/{id}")
    public Meal update(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id,
            @Valid @RequestBody Meal meal) {
        AppUser user = auth.requireUser(header);
        find(id, user); // 404 if it is not this user's record
        meal.setId(id);
        meal.setUser(user);
        return repository.save(meal);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id) {
        repository.delete(find(id, auth.requireUser(header)));
    }

    private Meal find(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Meal not found"));
    }
}
