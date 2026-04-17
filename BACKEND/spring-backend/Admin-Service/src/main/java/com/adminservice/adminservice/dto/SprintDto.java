package com.adminservice.adminservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SprintDto {
    
    @JsonAlias({"_id", "sprintId", "id"})
    private String id;
    
    private String projectId;
    private String title;
    private String goal;
    private String status; 
    
    // CHANGED to match the JSON exactly:
    private Long startTime;
    private Long endTime;
}