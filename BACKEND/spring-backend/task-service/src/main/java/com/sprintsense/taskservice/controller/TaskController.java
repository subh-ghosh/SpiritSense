package com.sprintsense.taskservice.controller;

import com.sprintsense.taskservice.model.Task;
import com.sprintsense.taskservice.service.TaskDomainService;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskDomainService taskDomainService;

    @PostMapping
    public Task createTask(@RequestBody CreateTaskRequest request) {
        return taskDomainService.createTask(new TaskDomainService.CreateTaskCommand(
                request.projectId(),
                request.sprintId(),
                request.title(),
                request.description(),
                request.assigneeId(),
                request.ownerId(),
                request.status(),
                request.priority()));
    }

    @PutMapping("/{taskId}/status")
    public Task updateStatus(@PathVariable String taskId, @RequestBody UpdateStatusRequest request) {
        return taskDomainService.updateStatus(taskId, request.status());
    }

    @GetMapping("/project/{projectId}/sprint/{sprintId}")
    public List<Task> getTasksByProjectAndSprint(@PathVariable String projectId, @PathVariable String sprintId) {
        return taskDomainService.getTasksByProjectAndSprint(projectId, sprintId);
    }

    @GetMapping("/{taskId}")
    public Task getTaskById(@PathVariable String taskId) {
        return taskDomainService.getTaskById(taskId);
    }

    @GetMapping("/project/{projectId}")
    public List<Task> getTasksByProject(@PathVariable String projectId) {
        return taskDomainService.getTasksByProject(projectId);
    }

    @GetMapping("/project/{projectId}/user/{userId}")
    public List<Task> getTasksByProjectAndUser(@PathVariable String projectId, @PathVariable String userId) {
        return taskDomainService.getTasksByProjectAndUser(projectId, userId);
    }

    public record CreateTaskRequest(
            @NotBlank String projectId,
            String sprintId,
            @NotBlank String title,
            String description,
            String assigneeId,
            String ownerId,
            String status,
            String priority) {}

    public record UpdateStatusRequest(@NotBlank String status) {}
}
