package com.sprintsense.projectservice.repository;

import com.sprintsense.projectservice.model.Sprint;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SprintRepository extends MongoRepository<Sprint, String> {
    List<Sprint> findByProjectId(String projectId);
    Optional<Sprint> findBySprintId(String sprintId);
    Optional<Sprint> findFirstByProjectIdAndStatus(String projectId, String status);
}
