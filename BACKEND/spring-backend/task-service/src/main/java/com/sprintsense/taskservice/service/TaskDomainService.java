package com.sprintsense.taskservice.service;

import com.sprintsense.taskservice.model.Task;
import com.sprintsense.taskservice.model.TaskDependency;
import com.sprintsense.taskservice.repository.TaskDependencyRepository;
import com.sprintsense.taskservice.repository.TaskRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TaskDomainService {

    private final TaskRepository taskRepository;
    private final TaskDependencyRepository taskDependencyRepository;

    public Task createTask(CreateTaskCommand command) {
        Instant now = Instant.now();
        Task task = Task.builder()
                .taskId(prefixedId("tsk"))
                .projectId(command.projectId())
                .sprintId(command.sprintId())
                .title(command.title())
                .description(command.description())
                .assigneeId(command.assigneeId())
                .ownerId(command.ownerId())
                .status(command.status() == null || command.status().isBlank() ? "TODO" : command.status())
                .priority(command.priority() == null || command.priority().isBlank() ? "MEDIUM" : command.priority())
                .createdAt(now)
                .updatedAt(now)
                .build();
        return taskRepository.save(task);
    }

    public Task updateStatus(String taskId, String status) {
        Task task = getTaskById(taskId);
        if ("DONE".equalsIgnoreCase(status)) {
            for (TaskDependency dependency : taskDependencyRepository.findByTaskId(taskId)) {
                Task parent = getTaskById(dependency.getDependsOnTaskId());
                if (!"DONE".equalsIgnoreCase(parent.getStatus())) {
                    throw new IllegalStateException("Dependency task is not complete");
                }
            }
        }
        task.setStatus(status);
        task.setUpdatedAt(Instant.now());
        return taskRepository.save(task);
    }

    public Task getTaskById(String taskId) {
        return taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
    }

    public List<Task> getTasksByProject(String projectId) {
        return taskRepository.findByProjectId(projectId);
    }

    public List<Task> getTasksByProjectAndUser(String projectId, String userId) {
        return taskRepository.findByProjectIdAndAssigneeId(projectId, userId);
    }

    public List<Task> getTasksByProjectAndSprint(String projectId, String sprintId) {
        return taskRepository.findByProjectIdAndSprintId(projectId, sprintId);
    }

    private String prefixedId(String prefix) {
        return prefix + "_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    public record CreateTaskCommand(
            String projectId,
            String sprintId,
            String title,
            String description,
            String assigneeId,
            String ownerId,
            String status,
            String priority) {}
}
