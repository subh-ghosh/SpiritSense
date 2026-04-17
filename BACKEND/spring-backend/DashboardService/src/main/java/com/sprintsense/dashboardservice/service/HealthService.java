package com.sprintsense.dashboardservice.service;

import com.sprintsense.dashboardservice.model.Report;
import com.sprintsense.dashboardservice.repository.ReportRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class HealthService {
    private static final Logger log = LoggerFactory.getLogger(HealthService.class);
    private final ReportRepository reportRepository;
    private final RedisTemplate<String, String> redisTemplate;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public HealthService(ReportRepository reportRepository, RedisTemplate<String, String> redisTemplate, KafkaTemplate<String, Object> kafkaTemplate) {
        this.reportRepository = reportRepository;
        this.redisTemplate = redisTemplate;
        this.kafkaTemplate = kafkaTemplate;
    }

    public void processTaskEvent(String projectId, String eventType) {
        Report report = reportRepository.findByProjectId(projectId).orElseGet(() -> {
            log.info("Creating new report for projectId: {}", projectId);
            return Report.builder()
                .id("rep_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12))
                .projectId(projectId)
                .healthScore(100.0) // Start healthy
                .healthStatus("HEALTHY")
                .history(new ArrayList<>())
                .build();
        });

        if (report.getHistory() == null) {
            report.setHistory(new ArrayList<>());
        }

        double currentScore = report.getHealthScore();
        
        switch (eventType) {
            case "TASK_CREATED":
                currentScore -= 2.0;
                break;
            case "TASK_BLOCKED":
                currentScore -= 15.0;
                break;
            case "TASK_COMPLETED":
                currentScore += 10.0;
                break;
            case "TASK_STARTED":
                currentScore += 5.0;
                break;
        }
        
        if (currentScore > 100) currentScore = 100;
        if (currentScore < 0) currentScore = 0;
        report.setHealthScore(currentScore);

        if (currentScore >= 80) {
            report.setHealthStatus("HEALTHY");
        } else if (currentScore >= 50) {
            report.setHealthStatus("WARNING");
        } else if (currentScore >= 30) {
            report.setHealthStatus("RISK");
        } else {
            report.setHealthStatus("CRITICAL");
        }

        // Add history
        report.getHistory().add(new Report.HealthHistory(System.currentTimeMillis(), currentScore));

        reportRepository.save(report);
        log.info("Updated health report for project {}: Score {}, Status {}", projectId, currentScore, report.getHealthStatus());

        // Cache in redis
        redisTemplate.opsForValue().set("project:health:" + projectId, String.valueOf(currentScore));

        // Publish to Dashboard updates topic
        Map<String, Object> event = new HashMap<>();
        event.put("projectId", projectId);
        event.put("healthScore", currentScore);
        event.put("healthStatus", report.getHealthStatus());
        event.put("history", report.getHistory());
        event.put("timestamp", System.currentTimeMillis());
        kafkaTemplate.send("dashboard.updates", projectId, event);
    }
    
    public Report getReport(String projectId) {
        return reportRepository.findByProjectId(projectId).orElse(null);
    }
}
