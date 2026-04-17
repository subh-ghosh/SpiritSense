package com.sprintsense.taskservice.model;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "task_dependencies")
public class TaskDependency {
    @Id
    private String mongoId;
    private String taskId;
    private String dependsOnTaskId;
}
