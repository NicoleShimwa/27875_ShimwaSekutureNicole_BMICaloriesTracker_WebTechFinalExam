package com.example.tracker;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** Finds out who is calling, using the header "Authorization: Bearer <token>". */
@Service
public class AuthService {

    private final AppUserRepository users;

    public AuthService(AppUserRepository users) {
        this.users = users;
    }

    public AppUser requireUser(String header) {
        if (header != null && header.startsWith("Bearer ")) {
            AppUser user = users.findByToken(header.substring(7)).orElse(null);
            if (user != null) {
                return user;
            }
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in");
    }
}
