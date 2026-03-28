package com.sprintsense.project_service.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {

    public static final String PROJECT_CREATED_TOPIC   = "project.created";
    public static final String MEMBER_ADDED_TOPIC      = "project.member.added";

    @Bean
    public NewTopic projectCreatedTopic() {
        return TopicBuilder.name(PROJECT_CREATED_TOPIC)
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic memberAddedTopic() {
        return TopicBuilder.name(MEMBER_ADDED_TOPIC)
                .partitions(3)
                .replicas(1)
                .build();
    }
}