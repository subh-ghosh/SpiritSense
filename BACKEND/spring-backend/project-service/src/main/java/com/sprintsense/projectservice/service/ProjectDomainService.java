package com.sprintsense.projectservice.service;

import com.sprintsense.projectservice.model.Project;
import com.sprintsense.projectservice.model.ProjectMember;
import com.sprintsense.projectservice.model.Sprint;
import com.sprintsense.projectservice.repository.ProjectMemberRepository;
import com.sprintsense.projectservice.repository.ProjectRepository;
import com.sprintsense.projectservice.repository.SprintRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProjectDomainService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final SprintRepository sprintRepository;

    public Project createProject(String name, String description, String ownerId) {
        Instant now = Instant.now();
        String projectId = prefixedId("prj");

        Project project = Project.builder()
                .projectId(projectId)
                .name(name)
                .description(description)
                .ownerId(ownerId)
                .archived(false)
                .createdAt(now)
                .updatedAt(now)
                .build();

        projectRepository.save(project);
        projectMemberRepository.save(ProjectMember.builder()
                .projectId(projectId)
                .userId(ownerId)
                .role("OWNER")
                .createdAt(now)
                .build());

        sprintRepository.save(Sprint.builder()
                .sprintId(prefixedId("spr"))
                .projectId(projectId)
                .name("Sprint 1")
                .status("ACTIVE")
                .startTime(now)
                .endTime(now.plus(14, ChronoUnit.DAYS))
                .createdAt(now)
                .build());

        return project;
    }

    public List<Project> getProjectsForUser(String userId) {
        List<Project> projects = new ArrayList<>(projectRepository.findByOwnerId(userId));
        for (ProjectMember member : projectMemberRepository.findByUserId(userId)) {
            projectRepository.findByProjectId(member.getProjectId()).ifPresent(project -> {
                if (projects.stream().noneMatch(existing -> existing.getProjectId().equals(project.getProjectId()))) {
                    projects.add(project);
                }
            });
        }
        return projects;
    }

    public List<ProjectMember> getProjectMembers(String projectId) {
        return projectMemberRepository.findByProjectId(projectId);
    }

    public ProjectMember addMember(String projectId, String userId, String role) {
        return projectMemberRepository.findByProjectIdAndUserId(projectId, userId)
                .orElseGet(() -> projectMemberRepository.save(ProjectMember.builder()
                        .projectId(projectId)
                        .userId(userId)
                        .role(role == null || role.isBlank() ? "MEMBER" : role)
                        .createdAt(Instant.now())
                        .build()));
    }

    public List<Sprint> getProjectSprints(String projectId) {
        return sprintRepository.findByProjectId(projectId);
    }

    public Sprint createPlannedSprint(String projectId, String sprintName) {
        return sprintRepository.save(Sprint.builder()
                .sprintId(prefixedId("spr"))
                .projectId(projectId)
                .name((sprintName == null || sprintName.isBlank()) ? "Planned Sprint" : sprintName)
                .status("PLANNED")
                .createdAt(Instant.now())
                .build());
    }

    public Sprint startSprint(String projectId, String sprintId) {
        sprintRepository.findFirstByProjectIdAndStatus(projectId, "ACTIVE").ifPresent(active -> {
            active.setStatus("COMPLETED");
            sprintRepository.save(active);
        });

        Sprint sprint = sprintRepository.findBySprintId(sprintId)
                .orElseThrow(() -> new IllegalArgumentException("Sprint not found"));

        Instant now = Instant.now();
        sprint.setStatus("ACTIVE");
        sprint.setStartTime(now);
        sprint.setEndTime(now.plus(14, ChronoUnit.DAYS));
        return sprintRepository.save(sprint);
    }

    public Project archiveProject(String projectId, boolean archived) {
        Project project = projectRepository.findByProjectId(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        project.setArchived(archived);
        project.setUpdatedAt(Instant.now());
        return projectRepository.save(project);
    }

    public void deleteProject(String projectId) {
        projectRepository.findByProjectId(projectId).ifPresent(projectRepository::delete);
    }

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public Project getProjectById(String projectId) {
        return projectRepository.findByProjectId(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
    }

    public ProjectMember updateMemberRole(String projectId, String userId, String role) {
        ProjectMember member = projectMemberRepository.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Project member not found"));
        member.setRole(role);
        return projectMemberRepository.save(member);
    }

    public void removeMember(String projectId, String userId) {
        projectMemberRepository.deleteByProjectIdAndUserId(projectId, userId);
    }

    public Sprint getSprintById(String sprintId) {
        return sprintRepository.findBySprintId(sprintId)
                .orElseThrow(() -> new IllegalArgumentException("Sprint not found"));
    }

    private String prefixedId(String prefix) {
        return prefix + "_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
