package com.sprintsense.project_service.service;

import com.sprintsense.project_service.config.KafkaTopicConfig;
import com.sprintsense.project_service.dto.AddMemberRequest;
import com.sprintsense.project_service.dto.CreateProjectRequest;
import com.sprintsense.project_service.dto.ProjectResponse;
import com.sprintsense.project_service.model.Project;
import com.sprintsense.project_service.model.ProjectMember;
import com.sprintsense.project_service.repository.ProjectMemberRepository;
import com.sprintsense.project_service.repository.ProjectRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private static final Logger log = LoggerFactory.getLogger(ProjectService.class);

    @Autowired private ProjectRepository projectRepository;
    @Autowired private ProjectMemberRepository projectMemberRepository;
    @Autowired private KafkaTemplate<String, Object> kafkaTemplate;
    @Autowired private EmailService emailService;

    // ── Create Project ────────────────────────────────────────────────────────
    @CacheEvict(value = "user-projects", key = "#userId")
    public ProjectResponse createProject(CreateProjectRequest request, String userId) {
        String projectId = "prj_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String memberId  = "mem_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        long now = System.currentTimeMillis();

        log.debug("Creating project '{}' for user {}", request.getName(), userId);

        Project project = new Project(projectId, request.getName(), userId, now, false);
        projectRepository.save(project);

        ProjectMember ownerMembership = new ProjectMember(memberId, projectId, userId, "OWNER", now);
        projectMemberRepository.save(ownerMembership);

        // Publish to Kafka
        Map<String, Object> event = new HashMap<>();
        event.put("projectId", projectId);
        event.put("name", request.getName());
        event.put("createdBy", userId);
        event.put("createdAt", now);
       try {
    kafkaTemplate.send(KafkaTopicConfig.PROJECT_CREATED_TOPIC, projectId, event);
    log.info("[Kafka] Published project.created for projectId={}", projectId);
} catch (Exception e) {
    log.error("[Kafka] Failed to publish event: {}", e.getMessage());
}
        log.info("[Kafka] Published project.created for projectId={}", projectId);

        ProjectResponse response = new ProjectResponse();
        response.setId(projectId);
        response.setName(project.getName());
        response.setCreatedBy(userId);
        response.setCreatedAt(now);
        response.setArchived(false);
        response.setUserRole("OWNER");
        return response;
    }

    // ── Add Member ────────────────────────────────────────────────────────────
    @CacheEvict(value = "user-projects", key = "#request.userId")
    public ProjectMember addMember(String projectId, AddMemberRequest request) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        if (projectMemberRepository.existsByProjectIdAndUserId(projectId, request.getUserId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already a member");
        }

        String memberId = "mem_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        long now = System.currentTimeMillis();

        ProjectMember member = new ProjectMember(memberId, projectId, request.getUserId(), request.getRole(), now);
        projectMemberRepository.save(member);

        // Publish to Kafka
        Map<String, Object> event = new HashMap<>();
        event.put("projectId", projectId);
        event.put("userId", request.getUserId());
        event.put("role", request.getRole());
        event.put("addedAt", now);
        kafkaTemplate.send(KafkaTopicConfig.MEMBER_ADDED_TOPIC, projectId, event);
        log.info("[Kafka] Published project.member.added for projectId={} userId={}", projectId, request.getUserId());

        // Send email — failure does NOT fail the whole request
        try {
            String subject = "You've been added to a project on SprintSense";
            String body = "<div style='font-family: Arial, sans-serif; max-width: 600px;'>"
                + "<h2 style='color: #4f46e5;'>You've been added to a project!</h2>"
                + "<p>Hi there,</p>"
                + "<p><b>" + request.getAddedByName() + "</b> has added you to the project "
                + "<b>" + project.getName() + "</b> on SprintSense.</p>"
                + "<p>Your role: <b>" + request.getRole() + "</b></p>"
                + "<br/><p>Log in to SprintSense to start collaborating.</p>"
                + "<hr style='border:none;border-top:1px solid #e2e8f0;margin:24px 0'/>"
                + "<p style='color:#94a3b8;font-size:12px;'>SprintSense — The first coordination observatory for real-time teams.</p>"
                + "</div>";

            emailService.sendEmail(request.getEmail(), subject, body);
            log.info("[Email] Sent member invitation to {}", request.getEmail());
        } catch (Exception e) {
            log.error("[Email] Failed to send invitation to {}: {}", request.getEmail(), e.getMessage());
        }

        return member;
    }

    // ── Get Projects ──────────────────────────────────────────────────────────
    @Cacheable(value = "user-projects", key = "#userId")
    public List<ProjectResponse> getProjectsForUser(String userId) {
        log.debug("Cache MISS — fetching projects from MongoDB for user {}", userId);

        List<ProjectMember> memberships = projectMemberRepository.findByUserId(userId);

        return memberships.stream().map(membership -> {
            Project project = projectRepository.findById(membership.getProjectId()).orElse(null);
            if (project == null) return null;

            ProjectResponse res = new ProjectResponse();
            res.setId(project.getId());
            res.setName(project.getName());
            res.setCreatedBy(project.getCreatedBy());
            res.setCreatedAt(project.getCreatedAt());
            res.setArchived(project.isArchived());
            res.setUserRole(membership.getRole());
            return res;
        }).filter(r -> r != null).collect(Collectors.toList());
    }

    @CacheEvict(value = "user-projects", key = "#userId")
public void deleteProject(String projectId, String userId) {
    Project project = projectRepository.findById(projectId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

    // Security check: Only the creator/owner can delete
    if (!project.getCreatedBy().equals(userId)) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the project owner can delete this project");
    }

    // 1. Delete all project members first
    projectMemberRepository.deleteByProjectId(projectId);

    // 2. Delete the project itself
    projectRepository.deleteById(projectId);

    log.info("Project {} deleted by user {}", projectId, userId);

    // 3. Optional: Publish a 'project.deleted' event to Kafka if other services need to clean up
    try {
        kafkaTemplate.send("project.deleted", projectId, Map.of("projectId", projectId, "deletedBy", userId));
    } catch (Exception e) {
        log.error("Failed to publish delete event: {}", e.getMessage());
    }
}
}