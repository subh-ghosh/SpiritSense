package com.adminservice.adminservice.service;

import com.adminservice.adminservice.model.Admin;
import com.adminservice.adminservice.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AdminAuthService {

    @Autowired
    private AdminRepository adminRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Admin authenticateAdmin(String username, String rawPassword) throws Exception {

        System.out.println("=== DEBUG START ===");
        System.out.println("Attempting to authenticate admin with username: " + username);
        
        // Let's see if Spring Boot can see ANY data at all
        long count = adminRepository.count();
        System.out.println("Total Admins found in database collection: " + count);
        
        if (count > 0) {
            List<Admin> allAdmins = adminRepository.findAll();
            System.out.println("First admin in DB is: " + allAdmins.get(0).getAdminUsername());
        }

        Admin admin = adminRepository.findByAdminUsername(username);
        
        if (admin == null) {
            System.out.println("❌ ERROR: findByAdminUsername returned NULL");
            System.out.println("=== DEBUG END ===");
            throw new Exception("ADMIN_AUTH_FAILED: Invalid credentials");
        }

        System.out.println("✅ SUCCESS: Admin found! Proceeding to password check...");
        System.out.println("=== DEBUG END ===");

        if (!passwordEncoder.matches(rawPassword, admin.getAdminPassword())) {
            throw new Exception("ADMIN_AUTH_FAILED: Invalid credentials");
        }

        return admin; 
    }
}