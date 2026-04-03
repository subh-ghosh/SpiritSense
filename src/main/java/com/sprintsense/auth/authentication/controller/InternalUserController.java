package com.sprintsense.auth.authentication.controller;

import com.sprintsense.auth.authentication.model.User;
import com.sprintsense.auth.authentication.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/users")
public class InternalUserController {

    @Autowired
    private UserRepository userRepository;

    @Value("${sprintsense.internal.secret:sprintsense-super-secret-key-2026}")
    private String internalSecret;

    // The gatekeeper method for S2S calls
    private boolean isAuthorized(HttpServletRequest request) {
        return internalSecret.equals(request.getHeader("X-Internal-Secret"));
    }

    // Get all users in the system
    @GetMapping("/all")
    public ResponseEntity<List<User>> getAllUsers(HttpServletRequest request) {
        if (!isAuthorized(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.ok(userRepository.findAll());
    }

    // Get a specific user by their usr_ ID
    @GetMapping("/{userId}")
    public ResponseEntity<User> getUserById(@PathVariable String userId, HttpServletRequest request) {
        if (!isAuthorized(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        
        User user = userRepository.findByUserId(userId);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(user);
    }
}