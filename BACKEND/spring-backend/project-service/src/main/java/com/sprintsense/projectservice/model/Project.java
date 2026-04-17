package com.sprintsense.projectservice.model;

import java.time.Instant;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "projects")
public class Project {
    @Id
    private String mongoId;
    private String projectId;
    private String name;
    private String description;
    private String ownerId;
    private boolean archived;
    private Instant createdAt;
    private Instant updatedAt;
}
