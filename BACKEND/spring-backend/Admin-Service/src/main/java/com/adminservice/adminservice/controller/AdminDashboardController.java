package com.adminservice.adminservice.controller;

import com.adminservice.adminservice.dto.ProjectDto;
import com.adminservice.adminservice.dto.ProjectMemberDto;
import com.adminservice.adminservice.dto.SprintDto;
import com.adminservice.adminservice.dto.TaskDto;
import com.adminservice.adminservice.dto.UserDto;
import com.adminservice.adminservice.service.AdminDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "*") 
public class AdminDashboardController {

    @Autowired
    private AdminDashboardService dashboardService;

    // ── USERS ENDPOINTS ──

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(dashboardService.fetchAllUsersSystemWide());
    }

    @PutMapping("/users/{userId}")
    public ResponseEntity<?> updateUser(@PathVariable String userId, @RequestBody UserDto updatedUser) {
        try {
            dashboardService.updateUser(userId, updatedUser);
            return ResponseEntity.ok().body("{\"message\": \"User updated successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable String userId) {
        try {
            dashboardService.deleteUser(userId);
            return ResponseEntity.ok().body("{\"message\": \"User deleted successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    // ── PROJECTS ENDPOINTS ──

    @GetMapping("/projects")
    public ResponseEntity<List<ProjectDto>> getAllProjects() {
        return ResponseEntity.ok(dashboardService.fetchAllProjectsSystemWide());
    }

    // ── MEMBERS ENDPOINTS ──

    @GetMapping("/projects/{projectId}/members")
    public ResponseEntity<List<ProjectMemberDto>> getProjectMembers(@PathVariable String projectId) {
        return ResponseEntity.ok(dashboardService.fetchProjectMembers(projectId));
    }

    @PutMapping("/projects/{projectId}/members/{userId}/role")
    public ResponseEntity<?> updateRole(@PathVariable String projectId, @PathVariable String userId, @RequestParam String role) {
        try {
            dashboardService.updateMemberRole(projectId, userId, role);
            return ResponseEntity.ok().body("{\"message\": \"Role updated successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @DeleteMapping("/projects/{projectId}/members/{userId}")
    public ResponseEntity<?> removeMember(@PathVariable String projectId, @PathVariable String userId) {
        try {
            dashboardService.removeMemberFromProject(projectId, userId);
            return ResponseEntity.ok().body("{\"message\": \"Member removed successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    // ── SPRINTS & TASKS ENDPOINTS ──

    @GetMapping("/projects/{projectId}/sprints")
    public ResponseEntity<List<SprintDto>> getProjectSprints(@PathVariable String projectId) {
        return ResponseEntity.ok(dashboardService.fetchProjectSprints(projectId));
    }

    @GetMapping("/projects/{projectId}/sprints/{sprintId}/tasks")
    public ResponseEntity<List<TaskDto>> getSprintTasks(@PathVariable String projectId, @PathVariable String sprintId) {
        return ResponseEntity.ok(dashboardService.fetchSprintTasks(projectId, sprintId));
    }
}