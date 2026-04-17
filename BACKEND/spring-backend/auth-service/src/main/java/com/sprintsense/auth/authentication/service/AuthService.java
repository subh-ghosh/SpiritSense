package com.sprintsense.auth.authentication.service;

import lombok.extern.slf4j.Slf4j;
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

@Slf4j // <-- Added Lombok logging
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthEventPublisher authEventPublisher;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private EmailService emailService; 

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    public void initiateForgotPassword(String email) throws Exception {
        log.info("Initiating forgot password flow for email: [{}]", email);
        
        User user = userRepository.findByEmail(email);
        if (user == null) {
            log.warn("Forgot password failed: No account associated with email [{}]", email);
            throw new Exception("USER_NOT_FOUND: No account associated with this email");
        }

        // Generate 6-digit OTP
        String otp = String.valueOf((int) (Math.random() * 900000) + 100000);
        
        // Store OTP in Redis with 5-minute expiration
        redisTemplate.opsForValue().set("OTP_" + email, otp, 5, TimeUnit.MINUTES);
        log.debug("Stored OTP in Redis for email [{}] with 5-minute TTL", email);
        
        // Send the real email using your EmailService
        String subject = "Your SprintSense Verification Code";
        String body = "<h3>Password Recovery</h3>" +
                      "<p>Your verification code is: <b>" + otp + "</b></p>" +
                      "<p>This code will expire in 5 minutes.</p>";
        
        emailService.sendEmail(email, subject, body); 
        log.info("Successfully sent forgot password OTP email to [{}]", email);
    }

    public boolean verifyOtp(String email, String otp) throws Exception {
        log.info("Attempting OTP verification for email: [{}]", email);
        
        String storedOtp = redisTemplate.opsForValue().get("OTP_" + email);
        
        if (storedOtp == null) {
            log.warn("OTP verification failed: OTP expired or not found for email [{}]", email);
            throw new Exception("OTP_EXPIRED: Please request a new code");
        }
        
        if (!storedOtp.equals(otp)) {
            log.warn("OTP verification failed: Incorrect OTP entered for email [{}]", email);
            throw new Exception("INVALID_OTP: The code entered is incorrect");
        }

        // Mark email as verified in Redis for the next 10 minutes to allow password update
        redisTemplate.opsForValue().set("VERIFIED_" + email, "true", 10, TimeUnit.MINUTES);
        redisTemplate.delete("OTP_" + email); // Clean up OTP
        
        log.info("Successfully verified OTP for email [{}]. Verification flag set in Redis for 10 minutes.", email);
        return true;
    }

    public void updatePassword(String email, String newPassword) throws Exception {
        log.info("Attempting password update for email: [{}]", email);
        
        String isVerified = redisTemplate.opsForValue().get("VERIFIED_" + email);
        
        if (isVerified == null || !isVerified.equals("true")) {
            log.warn("Password update blocked: Email [{}] is not verified (Verification flag missing/expired)", email);
            throw new Exception("UNAUTHORIZED: Email verification required before password update");
        }

        User user = userRepository.findByEmail(email);
        if (user == null) {
            log.error("Password update failed: Verified email [{}] no longer exists in database", email);
            throw new Exception("USER_NOT_FOUND: Account no longer exists");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        
        // Clean up verification flag
        redisTemplate.delete("VERIFIED_" + email);
        log.info("Successfully updated password for user [{}] and cleared Redis verification flag", user.getUserId());
    }

    public User registerUser(Map<String, String> userData) throws Exception {
        String email = userData.get("email");
        log.info("Attempting to register new user with email: [{}]", email);
        
        try {
            if (userRepository.findByEmail(email) != null) {
                log.warn("Registration blocked: Email [{}] is already registered", email);
                throw new Exception("ACCOUNT_EXISTS: Email is already registered");
            }

            User user = new User();
            user.setUserId("usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
            user.setEmail(email);
            user.setUsername(userData.get("username"));
            user.setPasswordHash(passwordEncoder.encode(userData.get("password")));
            user.setProfilePhotoUrl(userData.get("profilePhotoUrl"));
            user.setSignupProvider(userData.get("provider"));
            user.setActive(true);
            user.setCreatedAt(System.currentTimeMillis());
            user.setLastLoginAt(System.currentTimeMillis());

            User savedUser = userRepository.save(user);
            log.info("Successfully registered and saved new user with ID: [{}]", savedUser.getUserId());

            // Broadcast the creation to the rest of the microservices
            authEventPublisher.publishUserStatus(savedUser.getUserId(), true, "REGISTERED");
            log.debug("Published 'REGISTERED' event for user [{}]", savedUser.getUserId());

            return savedUser;
        } catch (Exception e) {
            log.error("Registration failed for email [{}]. Error: {}", email, e.getMessage(), e);
            throw new Exception("REGISTRATION_FAILED: " + e.getMessage());
        }
    }

    public User login(String email, String password) throws Exception {
        log.info("Login attempt for email: [{}]", email);
        
        User user = userRepository.findByEmail(email);
        if (user == null) {
            log.warn("Login failed: User not found for email [{}]", email);
            throw new Exception("AUTH_FAILED: User not found");
        }
        
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            log.warn("Login failed: Invalid password provided for user [{}]", user.getUserId());
            throw new Exception("AUTH_FAILED: Invalid credentials");
        }

        user.setLastLoginAt(System.currentTimeMillis());
        User savedUser = userRepository.save(user);
        
        log.info("Successful login for user [{}]", savedUser.getUserId());
        return savedUser;
    }
    
    public User findByEmail(String email) {
        log.debug("Fetching user by email: [{}]", email);
        return userRepository.findByEmail(email);
    }
}