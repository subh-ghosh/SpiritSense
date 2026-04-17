package com.sprintsense.taskservice.repository;

import com.sprintsense.taskservice.model.Task;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TaskRepository extends MongoRepository<Task, String> {
    Optional<Task> findByTaskId(String taskId);
    List<Task> findByProjectId(String projectId);
    List<Task> findByProjectIdAndSprintId(String projectId, String sprintId);
    List<Task> findByProjectIdAndAssigneeId(String projectId, String assigneeId);
}
