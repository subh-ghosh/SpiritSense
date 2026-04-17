package com.adminservice.adminservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@Component
public class AdminProjectEventListener {

    private static final Logger log = LoggerFactory.getLogger(AdminProjectEventListener.class);

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    // ── Listen for New Projects ───────────────────────────────────────────────
    @KafkaListener(topics = "project.created", groupId = "admin-service-group")
    public void onProjectCreated(Map<String, Object> event) {
        try {
            String projectId = (String) event.get("projectId");
            String name = (String) event.get("name");
            String createdBy = (String) event.get("createdBy");

            // Cache the project's existence for high-speed Admin checks
            redisTemplate.opsForValue().set("project:exists:" + projectId, "true", 7, TimeUnit.DAYS);
            
            log.info("[Kafka] Admin Service recorded new project creation: {} ({}) by {}", name, projectId, createdBy);
        } catch (Exception e) {
            log.error("[Kafka] Error processing project.created in Admin Service: {}", e.getMessage());
        }
    }

    // ── Listen for Project Deletions ──────────────────────────────────────────
    @KafkaListener(topics = "project.deleted", groupId = "admin-service-group")
    public void onProjectDeleted(Map<String, Object> event) {
        try {
            String projectId = (String) event.get("projectId");
            String deletedBy = (String) event.get("deletedBy");

            // Immediately purge this project from the Admin's Redis cache
            redisTemplate.delete("project:exists:" + projectId);

            log.info("[Kafka] Admin Service recorded project deletion: {} by {}", projectId, deletedBy);
        } catch (Exception e) {
            log.error("[Kafka] Error processing project.deleted in Admin Service: {}", e.getMessage());
        }
    }

    // ── Listen for New Members ────────────────────────────────────────────────
    @KafkaListener(topics = "project.member.added", groupId = "admin-service-group")
    public void onMemberAdded(Map<String, Object> event) {
        try {
            String projectId = (String) event.get("projectId");
            String userId = (String) event.get("userId");
            String role = (String) event.get("role");

            // You can use this to increment a member counter in Redis if your Admin dashboard needs it
            // redisTemplate.opsForValue().increment("project:memberCount:" + projectId);

            log.info("[Kafka] Admin Service recorded member {} added to project {} as {}", userId, projectId, role);
        } catch (Exception e) {
            log.error("[Kafka] Error processing project.member.added in Admin Service: {}", e.getMessage());
        }
    }
}