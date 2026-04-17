package com.sprintsense.dashboardservice.kafka;

import com.sprintsense.dashboardservice.service.HealthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class DashboardKafkaListener {
    private static final Logger log = LoggerFactory.getLogger(DashboardKafkaListener.class);
    private final HealthService healthService;

    public DashboardKafkaListener(HealthService healthService) {
        this.healthService = healthService;
    }

    @KafkaListener(topics = "task-events", groupId = "dashboard-service-group")
    public void listenTaskEvents(Map<String, Object> payload) {
        try {
            String eventType = (String) payload.get("eventType");
            String projectId = (String) payload.get("projectId");
            if (projectId != null && eventType != null) {
                log.info("Received task event: {} for project {}", eventType, projectId);
                healthService.processTaskEvent(projectId, eventType);
            }
        } catch (Exception e) {
            log.error("Failed to process task event", e);
        }
    }
}
