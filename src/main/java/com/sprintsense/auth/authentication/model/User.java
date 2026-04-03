package com.sprintsense.auth.authentication.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Map;

@Data
@Document(collection = "users")
public class User {

    @Id
    private String userId; // The primary key (usr_xxx)

    @Indexed(unique = true)
    private String email; //
    
    private String username;
    private String passwordHash; //
    private String profilePhotoUrl;
    
    private String signupProvider; // LOCAL | GOOGLE_PROFILE
    private boolean isActive; //

    private Long createdAt; // Epoch millis
    private Long lastLoginAt; //

    @Version
    private Long version; // Optimistic locking

    private Map<String, Object> metadata; // Future-proof storage
}