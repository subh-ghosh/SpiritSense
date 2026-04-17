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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internal/projects")
@RequiredArgsConstructor
public class InternalProjectController {

    private final ProjectDomainService projectDomainService;

    @GetMapping("/all")
    public List<Project> getAllProjects() {
        return projectDomainService.getAllProjects();
    }

    @GetMapping("/{projectId}")
    public Project getProjectById(@PathVariable String projectId) {
        return projectDomainService.getProjectById(projectId);
    }

    @GetMapping("/{projectId}/members")
    public List<ProjectMember> getProjectMembers(@PathVariable String projectId) {
        return projectDomainService.getProjectMembers(projectId);
    }

    @PutMapping("/{projectId}/members/{userId}/role")
    public ProjectMember updateMemberRole(
            @PathVariable String projectId,
            @PathVariable String userId,
            @RequestBody UpdateRoleRequest request) {
        return projectDomainService.updateMemberRole(projectId, userId, request.role());
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    public void removeMember(@PathVariable String projectId, @PathVariable String userId) {
        projectDomainService.removeMember(projectId, userId);
    }

    @GetMapping("/{projectId}/sprints")
    public List<Sprint> getProjectSprints(@PathVariable String projectId) {
        return projectDomainService.getProjectSprints(projectId);
    }

    @GetMapping("/sprints/{sprintId}")
    public Sprint getSprintById(@PathVariable String sprintId) {
        return projectDomainService.getSprintById(sprintId);
    }

    public record UpdateRoleRequest(@NotBlank String role) {}
}
