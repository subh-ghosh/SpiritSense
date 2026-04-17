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
public class AdminAuthEventListener {

    private static final Logger log = LoggerFactory.getLogger(AdminAuthEventListener.class);

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @KafkaListener(topics = "auth.events", groupId = "admin-service-group")
    public void consumeAuthEvent(Map<String, Object> event) {
        try {
            String userId = (String) event.get("userId");
            Boolean isActive = (Boolean) event.get("isActive");

            // Cache the core identity kill-switch. No role data here!
            String redisKey = "user:active:" + userId;
            redisTemplate.opsForValue().set(redisKey, String.valueOf(isActive), 7, TimeUnit.DAYS);
            
            log.info("[Kafka] Admin Service synced Auth kill-switch for {}. Active: {}", userId, isActive);
        } catch (Exception e) {
            log.error("[Kafka] Error processing auth event in Admin Service: {}", e.getMessage());
        }
    }
}