package com.sprintsense.projectservice.controller;

import com.sprintsense.projectservice.model.Project;
import com.sprintsense.projectservice.model.ProjectMember;
import com.sprintsense.projectservice.model.Sprint;
import com.sprintsense.projectservice.service.ProjectDomainService;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectDomainService projectDomainService;

    @PostMapping
    public Project createProject(@RequestBody CreateProjectRequest request) {
        return projectDomainService.createProject(request.name(), request.description(), request.ownerId());
    }

    @GetMapping
    public List<Project> getProjectsForUser(@RequestParam String userId) {
        return projectDomainService.getProjectsForUser(userId);
    }

    @GetMapping("/{projectId}/members")
    public List<ProjectMember> getProjectMembers(@PathVariable String projectId) {
        return projectDomainService.getProjectMembers(projectId);
    }

    @PostMapping("/{projectId}/members")
    public ProjectMember addMember(@PathVariable String projectId, @RequestBody AddMemberRequest request) {
        return projectDomainService.addMember(projectId, request.userId(), request.role());
    }

    @DeleteMapping("/{projectId}")
    public void deleteProject(@PathVariable String projectId) {
        projectDomainService.deleteProject(projectId);
    }

    @GetMapping("/{projectId}/sprints")
    public List<Sprint> getProjectSprints(@PathVariable String projectId) {
        return projectDomainService.getProjectSprints(projectId);
    }

    @PostMapping("/{projectId}/sprints")
    public Sprint createPlannedSprint(@PathVariable String projectId, @RequestBody(required = false) SprintRequest request) {
        String sprintName = request == null ? null : request.name();
        return projectDomainService.createPlannedSprint(projectId, sprintName);
    }

    @PutMapping("/{projectId}/sprints/{sprintId}/start")
    public Sprint startSprint(@PathVariable String projectId, @PathVariable String sprintId) {
        return projectDomainService.startSprint(projectId, sprintId);
    }

    @PutMapping("/{projectId}/archive")
    public Project archiveProject(@PathVariable String projectId) {
        return projectDomainService.archiveProject(projectId, true);
    }

    @PutMapping("/{projectId}/unarchive")
    public Project unarchiveProject(@PathVariable String projectId) {
        return projectDomainService.archiveProject(projectId, false);
    }

    public record CreateProjectRequest(@NotBlank String name, String description, @NotBlank String ownerId) {}
    public record AddMemberRequest(@NotBlank String userId, String role) {}
    public record SprintRequest(String name) {}
}
