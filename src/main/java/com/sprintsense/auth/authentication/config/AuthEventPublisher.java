package com.sprintsense.auth.authentication.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(AuthEventPublisher.class);
    private static final String AUTH_TOPIC = "auth.events";

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    public void publishUserStatus(String userId, boolean isActive, String action) {
        Map<String, Object> event = new HashMap<>();
        event.put("userId", userId);
        event.put("isActive", isActive);
        event.put("action", action); // e.g., "REGISTERED", "BANNED", "UPDATED"
        event.put("timestamp", System.currentTimeMillis());

        try {
            kafkaTemplate.send(AUTH_TOPIC, userId, event);
            log.info("[Kafka] Published auth.events for user {}: {}", userId, action);
        } catch (Exception e) {
            log.error("[Kafka] Failed to publish auth event: {}", e.getMessage());
        }
    }
}
