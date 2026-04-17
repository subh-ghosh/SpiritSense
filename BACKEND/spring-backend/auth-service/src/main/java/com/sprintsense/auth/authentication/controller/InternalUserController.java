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

    @Value("${sprintsense.internal.secret}")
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

    // Update (Edit) a specific user
    @PutMapping("/{userId}")
    public ResponseEntity<User> updateUser(
            @PathVariable String userId, 
            @RequestBody User updatedUserData, 
            HttpServletRequest request) {
            
        if (!isAuthorized(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        User existingUser = userRepository.findByUserId(userId);
        if (existingUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        // Update fields only if they are provided in the request body
        if (updatedUserData.getUsername() != null) {
            existingUser.setUsername(updatedUserData.getUsername());
        }
        if (updatedUserData.getEmail() != null) {
            existingUser.setEmail(updatedUserData.getEmail());
        }
        if (updatedUserData.getProfilePhotoUrl() != null) {
            existingUser.setProfilePhotoUrl(updatedUserData.getProfilePhotoUrl());
        }
        
        // Save and return the updated user
        User savedUser = userRepository.save(existingUser);
        return ResponseEntity.ok(savedUser);
    }

    // Delete a specific user
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable String userId, HttpServletRequest request) {
        if (!isAuthorized(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        User existingUser = userRepository.findByUserId(userId);
        if (existingUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        userRepository.delete(existingUser);
        return ResponseEntity.noContent().build(); // 204 No Content is standard for successful deletion
    }
}