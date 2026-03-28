package com.sprintsense.project_service.repository;

import com.sprintsense.project_service.model.ProjectMember;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectMemberRepository extends MongoRepository<ProjectMember, String> {
    List<ProjectMember> findByUserId(String userId);
    List<ProjectMember> findByProjectId(String projectId);
    boolean existsByProjectIdAndUserId(String projectId, String userId);

    void deleteByProjectId(String projectId);
}