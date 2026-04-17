package com.sprintsense.auth.authentication.controller;

import com.sprintsense.auth.authentication.config.JwtUtil;
import com.sprintsense.auth.authentication.model.User;
import com.sprintsense.auth.authentication.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> body) {
        Map<String, Object> response = new HashMap<>();
        try {
            User user = authService.registerUser(body);
            response.put("status", "success");
            response.put("userId", user.getUserId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

   @PostMapping("/login")
public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body, HttpServletResponse response) {
    Map<String, Object> res = new HashMap<>();
    try {
        User user = authService.login(body.get("email"), body.get("password"));
        
        // 1. Generate the 7-Day Session Token
        String jwt = jwtUtil.generateSessionToken(user.getEmail(), user.getUserId());
        
        // 2. Create the HttpOnly Cookie
        Cookie cookie = new Cookie("jwt", jwt);
        cookie.setHttpOnly(true);      // Prevents JavaScript access (XSS protection) 
        cookie.setSecure(false);       // Set to true when using HTTPS
        cookie.setPath("/");           // Available for all routes
        cookie.setMaxAge(604800);      // 7 days in seconds 
        
        response.addCookie(cookie);

        res.put("status", "success");
        res.put("userId", user.getUserId());
        return ResponseEntity.ok(res);
    } catch (Exception e) {
        res.put("status", "error");
        res.put("message", e.getMessage());
        return ResponseEntity.status(401).body(res);
    }
}

@GetMapping("/me")
public ResponseEntity<?> getCurrentUser(HttpServletRequest request) {
    try {
        // If Node is just forwarding the cookie, Spring needs to read it
        String jwtToken = null;
        if (request.getCookies() != null) {
            for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
                if ("jwt".equals(cookie.getName())) {
                    jwtToken = cookie.getValue();
                }
            }
        }

        if (jwtToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("No session");
        }

        // Use your JwtUtil to get the email from the token
        String email = jwtUtil.extractEmail(jwtToken); 
        User user = authService.findByEmail(email);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not found");
        }
        return ResponseEntity.ok(user);
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Token");
    }
}

// AuthController.java

@PostMapping("/forgot-password")
public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, String> body) {
    Map<String, Object> response = new HashMap<>();
    try {
        authService.initiateForgotPassword(body.get("email"));
        response.put("status", "success");
        response.put("message", "OTP sent to your email");
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        response.put("status", "error");
        response.put("message", e.getMessage());
        return ResponseEntity.badRequest().body(response);
    }
}

@PostMapping("/verify-otp")
public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> body) {
    Map<String, Object> response = new HashMap<>();
    try {
        authService.verifyOtp(body.get("email"), body.get("otp"));
        response.put("status", "success");
        response.put("message", "OTP verified successfully");
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        response.put("status", "error");
        response.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }
}

@PostMapping("/update-password")
public ResponseEntity<Map<String, Object>> updatePassword(@RequestBody Map<String, String> body) {
    Map<String, Object> response = new HashMap<>();
    try {
        authService.updatePassword(body.get("email"), body.get("password"));
        response.put("status", "success");
        response.put("message", "Password updated successfully");
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        response.put("status", "error");
        response.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }
}
}
