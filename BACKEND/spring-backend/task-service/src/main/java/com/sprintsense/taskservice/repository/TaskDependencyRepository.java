package com.sprintsense.taskservice.repository;

import com.sprintsense.taskservice.model.TaskDependency;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TaskDependencyRepository extends MongoRepository<TaskDependency, String> {
    List<TaskDependency> findByTaskId(String taskId);
}
