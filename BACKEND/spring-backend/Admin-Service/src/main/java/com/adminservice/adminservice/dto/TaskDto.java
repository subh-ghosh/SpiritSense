package com.adminservice.adminservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class TaskDto {
    
    @JsonAlias({"_id", "taskId", "id"})
    private String id;
    
    private String title;
    private String description;
    private String status; // e.g., TODO, IN_PROGRESS, DONE
    private String priority; // e.g., LOW, MEDIUM, HIGH
    private String assigneeId;
}