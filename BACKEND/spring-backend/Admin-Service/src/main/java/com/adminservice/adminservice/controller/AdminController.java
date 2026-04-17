package com.adminservice.adminservice.controller;

import com.adminservice.adminservice.model.Admin;
import com.adminservice.adminservice.service.AdminAuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*") // Allow requests from your React frontend
public class AdminController {

    @Autowired
    private AdminAuthService adminAuthService;

    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String,String> loginRequest) {
        try {
            // Call the authenticate method from the service you provided
            Admin admin = adminAuthService.authenticateAdmin(
                    loginRequest.get("username"), 
                    loginRequest.get("password")
            );

            // Create a safe response object (NEVER send the hashed password back to the frontend)
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            
            // Send back necessary admin details
            Map<String, Object> adminData = new HashMap<>();
            adminData.put("adminId", admin.getAdminId());
            adminData.put("adminUsername", admin.getAdminUsername());
            adminData.put("role", admin.getRole());
            
            response.put("admin", adminData);

            // Note: If your Node Gateway expects this service to generate a JWT, 
            // you would do that here. Otherwise, the Node Gateway can take this 
            // 200 OK response and issue its own token to the frontend.
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            // Catch the "ADMIN_AUTH_FAILED" exception thrown by AdminAuthService
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
        }
    }


}