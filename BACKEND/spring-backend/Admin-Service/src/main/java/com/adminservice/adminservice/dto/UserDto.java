package com.adminservice.adminservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class UserDto {
    
    // Tell Jackson to accept "_id", "userId", or "id" and map it here
    @JsonAlias({"_id", "userId", "id"})
    private String id;
    
    private String username;
    private String email;
    private String role;
    
    @JsonAlias({"active", "isActive"})
    @JsonProperty("isActive")
    private Boolean isActive;
}