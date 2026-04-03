package com.sprintsense.auth.authentication.service;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.sprintsense.auth.authentication.config.AuthEventPublisher;
import com.sprintsense.auth.authentication.model.User;
import com.sprintsense.auth.authentication.repository.UserRepository;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthEventPublisher authEventPublisher;

    @Autowired
    private PasswordEncoder passwordEncoder;
    // AuthService.java

@Autowired
private EmailService emailService; // Inject the provided Email Service

@Autowired
private RedisTemplate<String, String> redisTemplate;

public void initiateForgotPassword(String email) throws Exception {
    User user = userRepository.findByEmail(email);
    if (user == null) {
        throw new Exception("USER_NOT_FOUND: No account associated with this email");
    }

    // Generate 6-digit OTP
    String otp = String.valueOf((int) (Math.random() * 900000) + 100000);
    
    // Store OTP in Redis with 5-minute expiration
    redisTemplate.opsForValue().set("OTP_" + email, otp, 5, TimeUnit.MINUTES);
    
    // ✅ Send the real email using your EmailService
    String subject = "Your SprintSense Verification Code";
    String body = "<h3>Password Recovery</h3>" +
                  "<p>Your verification code is: <b>" + otp + "</b></p>" +
                  "<p>This code will expire in 5 minutes.</p>";
    
    emailService.sendEmail(email, subject, body); // Triggers the MimeMessage flow
    
}

public boolean verifyOtp(String email, String otp) throws Exception {
    String storedOtp = redisTemplate.opsForValue().get("OTP_" + email);
    
    if (storedOtp == null) {
        throw new Exception("OTP_EXPIRED: Please request a new code");
    }
    
    if (!storedOtp.equals(otp)) {
        throw new Exception("INVALID_OTP: The code entered is incorrect");
    }

    // Mark email as verified in Redis for the next 10 minutes to allow password update
    redisTemplate.opsForValue().set("VERIFIED_" + email, "true", 10, TimeUnit.MINUTES);
    redisTemplate.delete("OTP_" + email); // Clean up OTP
    return true;
}

public void updatePassword(String email, String newPassword) throws Exception {
    String isVerified = redisTemplate.opsForValue().get("VERIFIED_" + email);
    
    if (isVerified == null || !isVerified.equals("true")) {
        throw new Exception("UNAUTHORIZED: Email verification required before password update");
    }

    User user = userRepository.findByEmail(email);
    if (user == null) {
        throw new Exception("USER_NOT_FOUND: Account no longer exists");
    }

    user.setPasswordHash(passwordEncoder.encode(newPassword));
    userRepository.save(user);
    
    // Clean up verification flag
    redisTemplate.delete("VERIFIED_" + email);
}

    public User registerUser(Map<String, String> userData) throws Exception {
    try {
        if (userRepository.findByEmail(userData.get("email")) != null) {
            throw new Exception("ACCOUNT_EXISTS: Email is already registered");
        }

        User user = new User();
        user.setUserId("usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        user.setEmail(userData.get("email"));
        user.setUsername(userData.get("username"));
        user.setPasswordHash(passwordEncoder.encode(userData.get("password")));
        user.setProfilePhotoUrl(userData.get("profilePhotoUrl"));
        user.setSignupProvider(userData.get("provider"));
        user.setActive(true);
        user.setCreatedAt(System.currentTimeMillis());
        user.setLastLoginAt(System.currentTimeMillis());

        User savedUser = userRepository.save(user);

        // ✅ Broadcast the creation to the rest of the microservices
        authEventPublisher.publishUserStatus(savedUser.getUserId(), true, "REGISTERED");

        return savedUser;
    } catch (Exception e) {
        throw new Exception("REGISTRATION_FAILED: " + e.getMessage());
    }
}

    public User login(String email, String password) throws Exception {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new Exception("AUTH_FAILED: User not found");
        }
        
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new Exception("AUTH_FAILED: Invalid credentials");
        }

        user.setLastLoginAt(System.currentTimeMillis());
        return userRepository.save(user);
    }
    public User findByEmail(String email) {
    return userRepository.findByEmail(email);
            // Simple retrieval for session check
}
}
