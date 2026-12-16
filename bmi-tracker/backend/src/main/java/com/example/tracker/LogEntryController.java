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

/** Every method first checks who is logged in, and only touches that user's rows. */
@RestController
@RequestMapping("/api/entries")
@CrossOrigin(origins = "http://localhost:5173") // allow the React app to call us
public class LogEntryController {

    private final LogEntryRepository repository;
    private final AuthService auth;

    public LogEntryController(LogEntryRepository repository, AuthService auth) {
        this.repository = repository;
        this.auth = auth;
    }

    // READ all
    @GetMapping
    public List<LogEntry> getAll(
            @RequestHeader(value = "Authorization", required = false) String header) {
        return repository.findByUserOrderByLogDateAsc(auth.requireUser(header));
    }

    // READ one
    @GetMapping("/{id}")
    public LogEntry getOne(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id) {
        return find(id, auth.requireUser(header));
    }

    // CREATE
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LogEntry create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @Valid @RequestBody LogEntry entry) {
        entry.setUser(auth.requireUser(header));
        entry.setId(null); // the database chooses the id
        return repository.save(entry);
    }

    // UPDATE
    @PutMapping("/{id}")
    public LogEntry update(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id,
            @Valid @RequestBody LogEntry entry) {
        AppUser user = auth.requireUser(header);
        find(id, user); // 404 if it is not this user's entry
        entry.setId(id);
        entry.setUser(user);
        return repository.save(entry);
    }

    // DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable Long id) {
        repository.delete(find(id, auth.requireUser(header)));
    }

    private LogEntry find(Long id, AppUser user) {
        return repository.findByIdAndUser(id, user).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
    }
}
