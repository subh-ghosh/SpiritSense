package com.sprintsense.projectservice.model;

import java.time.Instant;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "project_members")
public class ProjectMember {
    @Id
    private String mongoId;
    private String projectId;
    private String userId;
    private String role;
    private Instant createdAt;
}
