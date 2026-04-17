package com.adminservice.adminservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProjectDto {
    
    // Tell Jackson to accept "_id", "projectId", or "id" and map it here
    @JsonAlias({"_id", "projectId", "id"})
    private String id; 

    private String name; 
    private String createdBy;
    private Long createdAt;
    private Boolean archived;

    private List<ProjectMemberDto> members; 
}