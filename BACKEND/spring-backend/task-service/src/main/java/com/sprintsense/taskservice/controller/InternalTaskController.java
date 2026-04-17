package com.sprintsense.taskservice.controller;

import com.sprintsense.taskservice.model.Task;
import com.sprintsense.taskservice.service.TaskDomainService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internal/tasks")
@RequiredArgsConstructor
public class InternalTaskController {

    private final TaskDomainService taskDomainService;

    @GetMapping("/project/{projectId}")
    public List<Task> getTasksByProject(@PathVariable String projectId) {
        return taskDomainService.getTasksByProject(projectId);
    }

    @GetMapping("/project/{projectId}/user/{userId}")
    public List<Task> getTasksByUser(@PathVariable String projectId, @PathVariable String userId) {
        return taskDomainService.getTasksByProjectAndUser(projectId, userId);
    }

    @GetMapping("/project/{projectId}/sprint/{sprintId}")
    public List<Task> getTasksByProjectAndSprint(@PathVariable String projectId, @PathVariable String sprintId) {
        return taskDomainService.getTasksByProjectAndSprint(projectId, sprintId);
    }

    @PostMapping
    public Task assignTaskInternal(@RequestBody TaskController.CreateTaskRequest request) {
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
}
