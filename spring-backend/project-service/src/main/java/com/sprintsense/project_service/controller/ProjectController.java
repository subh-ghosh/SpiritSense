package com.sprintsense.project_service.controller;

import com.sprintsense.project_service.dto.AddMemberRequest;
import com.sprintsense.project_service.dto.CreateProjectRequest;
import com.sprintsense.project_service.dto.ProjectResponse;
import com.sprintsense.project_service.model.ProjectMember;
import com.sprintsense.project_service.service.ProjectService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @PostMapping("")
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody CreateProjectRequest request,
            HttpServletRequest httpRequest) {

        String userId = httpRequest.getHeader("X-User-Id");
        if (userId == null || userId.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ProjectResponse response = projectService.createProject(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{projectId}/members")
    public ResponseEntity<ProjectMember> addMember(
            @PathVariable String projectId,
            @Valid @RequestBody AddMemberRequest request) {

        ProjectMember member = projectService.addMember(projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(member);
    }

    @GetMapping("")
    public ResponseEntity<List<ProjectResponse>> getProjects(
            HttpServletRequest httpRequest) {

        String userId = httpRequest.getHeader("X-User-Id");
        if (userId == null || userId.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<ProjectResponse> projects = projectService.getProjectsForUser(userId);
        return ResponseEntity.ok(projects);
    }

    @DeleteMapping("/{projectId}")
public ResponseEntity<Void> deleteProject(
        @PathVariable String projectId,
        HttpServletRequest httpRequest) {

    String userId = httpRequest.getHeader("X-User-Id");
    if (userId == null || userId.isBlank()) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    projectService.deleteProject(projectId, userId);
    return ResponseEntity.noContent().build();
}
}