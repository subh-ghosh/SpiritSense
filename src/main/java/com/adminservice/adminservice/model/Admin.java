package com.adminservice.adminservice.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Data
@Document(collection = "admins")
public class Admin {

    @Id
    private String adminId;

    // Dedicated admin login credentials
    @Indexed(unique = true)
    private String adminUsername; 
    private String adminPassword; // Please hash this before saving!
    
    private String role; // e.g., SUPER_ADMIN, MODERATOR
    private String grantedBy;
    private Long grantedAt;
}