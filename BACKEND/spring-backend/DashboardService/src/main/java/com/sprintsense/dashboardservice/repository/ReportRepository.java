package com.sprintsense.dashboardservice.repository;

import com.sprintsense.dashboardservice.model.Report;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReportRepository extends MongoRepository<Report, String> {
    Optional<Report> findByProjectId(String projectId);
}
