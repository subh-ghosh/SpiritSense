package com.sprintsense.project_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class AddMemberRequest {

    @NotBlank
    private String userId;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String addedByName;

    @Pattern(regexp = "OWNER|MEMBER", message = "Role must be OWNER or MEMBER")
    private String role = "MEMBER";
}