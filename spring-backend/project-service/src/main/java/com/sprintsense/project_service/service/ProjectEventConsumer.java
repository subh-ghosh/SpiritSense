package com.sprintsense.project_service.service;

import com.sprintsense.project_service.config.KafkaTopicConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class ProjectEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(ProjectEventConsumer.class);

    @KafkaListener(
        topics = KafkaTopicConfig.PROJECT_CREATED_TOPIC,
        groupId = "project-service-group"
    )
    public void onProjectCreated(Map<String, Object> event) {
        try {
            log.info("[Kafka] project.created → projectId={} name={} createdBy={}",
                    event.get("projectId"),
                    event.get("name"),
                    event.get("createdBy"));
            // Future: notify other services (workspace-service, notification-service, etc.)
        } catch (Exception e) {
            log.error("[Kafka] Error processing project.created event: {}", e.getMessage());
        }
    }

    @KafkaListener(
        topics = KafkaTopicConfig.MEMBER_ADDED_TOPIC,
        groupId = "project-service-group"
    )
    public void onMemberAdded(Map<String, Object> event) {
        try {
            log.info("[Kafka] project.member.added → projectId={} userId={} role={}",
                    event.get("projectId"),
                    event.get("userId"),
                    event.get("role"));
            // Future: send welcome notification, update workspace membership, etc.
        } catch (Exception e) {
            log.error("[Kafka] Error processing project.member.added event: {}", e.getMessage());
        }
    }
}