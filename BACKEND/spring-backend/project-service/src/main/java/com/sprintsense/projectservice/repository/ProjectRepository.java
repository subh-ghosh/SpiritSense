package com.sprintsense.projectservice.repository;

import com.sprintsense.projectservice.model.Project;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ProjectRepository extends MongoRepository<Project, String> {
    Optional<Project> findByProjectId(String projectId);
    List<Project> findByOwnerId(String ownerId);
}
