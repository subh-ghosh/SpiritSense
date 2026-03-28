package com.sprintsense.project_service.repository;

import com.sprintsense.project_service.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findByCreatedBy(String createdBy);

    void deleteById(String projectId);
}