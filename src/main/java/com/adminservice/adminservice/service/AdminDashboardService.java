package com.adminservice.adminservice.service;

import com.adminservice.adminservice.dto.ProjectDto;
import com.adminservice.adminservice.dto.ProjectMemberDto;
import com.adminservice.adminservice.dto.SprintDto;
import com.adminservice.adminservice.dto.TaskDto;
import com.adminservice.adminservice.dto.UserDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;

@Service
public class AdminDashboardService {

    private static final Logger log = LoggerFactory.getLogger(AdminDashboardService.class);
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${sprintsense.internal.secret:replace-me}")
    private String internalSecret;

    // Docker internal network URLs
    @Value("${service.url.project:http://localhost:8082}")
    private String projectServiceUrl;

    @Value("${service.url.auth:http://localhost:8080}")
    private String authServiceUrl;

    @Value("${service.url.task:http://localhost:8087}")
    private String taskServiceUrl;

    // Helper method to create the authorized headers
    private HttpEntity<String> getInternalHttpEntity() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Secret", internalSecret);
        return new HttpEntity<>(headers);
    }

    // Helper method to create authorized headers WITH a request body
    private <T> HttpEntity<T> getInternalHttpEntityWithBody(T body) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Secret", internalSecret);
        return new HttpEntity<>(body, headers);
    }

    // ── USERS ───────────────────────────────────────────────────────────────

    @Cacheable(value = "admin_all_users_v3")
    public List<UserDto> fetchAllUsersSystemWide() {
        log.info("Fetching all users from Auth Service (Cache Miss)");
        String url = authServiceUrl + "/api/internal/users/all";
        ResponseEntity<UserDto[]> response = restTemplate.exchange(
                url, HttpMethod.GET, getInternalHttpEntity(), UserDto[].class
        );
        return Arrays.asList(response.getBody());
    }

    @CacheEvict(value = "admin_all_users_v3", allEntries = true)
    public void updateUser(String userId, UserDto updatedUser) {
        String url = authServiceUrl + "/api/internal/users/" + userId;
        restTemplate.exchange(url, HttpMethod.PUT, getInternalHttpEntityWithBody(updatedUser), String.class);
        log.info("[Admin] Requested user update for {}", userId);
    }

    @CacheEvict(value = "admin_all_users_v3", allEntries = true)
    public void deleteUser(String userId) {
        String url = authServiceUrl + "/api/internal/users/" + userId;
        restTemplate.exchange(url, HttpMethod.DELETE, getInternalHttpEntity(), String.class);
        log.info("[Admin] Requested deletion for user {}", userId);
    }

    @Cacheable(value = "admin_user_details", key = "#userId")
    public UserDto fetchUserDetails(String userId) {
        String url = authServiceUrl + "/api/internal/users/" + userId;
        try {
            ResponseEntity<UserDto> response = restTemplate.exchange(url, HttpMethod.GET, getInternalHttpEntity(), UserDto.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("Failed to fetch user {}: {}", userId, e.getMessage());
            return null; 
        }
    }

    // ── PROJECTS ────────────────────────────────────────────────────────────

    @Cacheable(value = "admin_all_projects_v3")
    public List<ProjectDto> fetchAllProjectsSystemWide() {
        log.info("Fetching all projects from Project Service (Cache Miss)");
        String url = projectServiceUrl + "/api/internal/projects/all";
        ResponseEntity<ProjectDto[]> response = restTemplate.exchange(
                url, HttpMethod.GET, getInternalHttpEntity(), ProjectDto[].class
        );
        return Arrays.asList(response.getBody());
    }

    // ── MEMBERS ─────────────────────────────────────────────────────────────

    @Cacheable(value = "admin_project_members", key = "#projectId")
    public List<ProjectMemberDto> fetchProjectMembers(String projectId) {
        log.info("Fetching members for project {} from Project Service (Cache Miss)", projectId);
        String url = projectServiceUrl + "/api/internal/projects/" + projectId + "/members";
        
        ResponseEntity<ProjectMemberDto[]> response = restTemplate.exchange(
                url, HttpMethod.GET, getInternalHttpEntity(), ProjectMemberDto[].class
        );
        List<ProjectMemberDto> members = Arrays.asList(response.getBody());

        for (ProjectMemberDto member : members) {
            UserDto userDetails = fetchUserDetails(member.getUserId());
            if (userDetails != null) {
                member.setUsername(userDetails.getUsername());
                member.setEmail(userDetails.getEmail());
            } else {
                member.setUsername("Unknown User");
                member.setEmail("N/A");
            }
        }
        return members;
    }

    @CacheEvict(value = "admin_project_members", key = "#projectId")
    public void updateMemberRole(String projectId, String userId, String newRole) {
        String url = projectServiceUrl + "/api/internal/projects/" + projectId + "/members/" + userId + "/role?role=" + newRole;
        restTemplate.exchange(url, HttpMethod.PUT, getInternalHttpEntity(), String.class);
        log.info("[Admin] Requested role update for user {} in project {} to {}", userId, projectId, newRole);
    }

    @CacheEvict(value = "admin_project_members", key = "#projectId")
    public void removeMemberFromProject(String projectId, String userId) {
        String url = projectServiceUrl + "/api/internal/projects/" + projectId + "/members/" + userId;
        restTemplate.exchange(url, HttpMethod.DELETE, getInternalHttpEntity(), String.class);
        log.info("[Admin] Requested removal of user {} from project {}", userId, projectId);
    }

    // ── SPRINTS ─────────────────────────────────────────────────────────────

    @Cacheable(value = "admin_project_sprints_v2", key = "#projectId")
    public List<SprintDto> fetchProjectSprints(String projectId) {
        log.info("Fetching sprints for project {} from Project Service", projectId);
        String url = projectServiceUrl + "/api/internal/projects/" + projectId + "/sprints";
        try {
            ResponseEntity<SprintDto[]> response = restTemplate.exchange(
                    url, HttpMethod.GET, getInternalHttpEntity(), SprintDto[].class
            );
            return Arrays.asList(response.getBody());
        } catch (Exception e) {
            log.error("Failed to fetch sprints for project {}: {}", projectId, e.getMessage());
            return List.of(); 
        }
    }

    // ── TASKS ───────────────────────────────────────────────────────────────

    @Cacheable(value = "admin_sprint_tasks", key = "#sprintId")
    public List<TaskDto> fetchSprintTasks(String projectId, String sprintId) {
        log.info("Fetching tasks for sprint {} from Project Service", sprintId);
        String url = taskServiceUrl + "/api/internal/tasks/project" + projectId + "/sprint/" + sprintId + "/tasks";
        try {
            ResponseEntity<TaskDto[]> response = restTemplate.exchange(
                    url, HttpMethod.GET, getInternalHttpEntity(), TaskDto[].class
            );
            return Arrays.asList(response.getBody());
        } catch (Exception e) {
            log.error("Failed to fetch tasks for sprint {}: {}", sprintId, e.getMessage());
            return List.of(); 
        }
    }
}

