package com.adminservice.adminservice.dto;

import lombok.Data;

@Data
public class ProjectMemberDto {
    private String userId;
    private String role;
    private String joinedAt;
    
    // Add these fields to hold the Auth Service data
    private String username; 
    private String email;    
}