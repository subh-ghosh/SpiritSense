package com.sprintsense.project_service.model;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Document(collection = "project_members")
@AllArgsConstructor
@NoArgsConstructor
@ToString
@Data
public class ProjectMember {

    @Id
    private String id;
    private String projectId;
    private String userId;
    private String role;
    private long joinedAt;

}