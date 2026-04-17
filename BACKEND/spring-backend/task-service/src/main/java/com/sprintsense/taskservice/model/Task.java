package com.sprintsense.taskservice.model;

import java.time.Instant;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "tasks")
public class Task {
    @Id
    private String mongoId;
    private String taskId;
    private String projectId;
    private String sprintId;
    private String title;
    private String description;
    private String assigneeId;
    private String ownerId;
    private String status;
    private String priority;
    private Instant createdAt;
    private Instant updatedAt;
}
