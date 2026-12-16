package com.example.tracker;

import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/** Turns errors into simple JSON like {"message": "..."} that React can show. */
@RestControllerAdvice
public class ApiExceptionHandler {

    // A field broke a rule such as @Min or @NotNull
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> invalid(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(". "));
        return reply(HttpStatus.BAD_REQUEST, message);
    }

    // Broken JSON or wrong data type
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> unreadable(HttpMessageNotReadableException ex) {
        return reply(HttpStatus.BAD_REQUEST, "The data sent is not valid");
    }

    // The date column is unique
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> duplicate(DataIntegrityViolationException ex) {
        return reply(HttpStatus.CONFLICT, "An entry for this date already exists. Edit it instead.");
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> status(ResponseStatusException ex) {
        return reply(ex.getStatusCode().value(), ex.getReason());
    }

    private ResponseEntity<Map<String, String>> reply(HttpStatus status, String message) {
        return reply(status.value(), message);
    }

    private ResponseEntity<Map<String, String>> reply(int status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
}
