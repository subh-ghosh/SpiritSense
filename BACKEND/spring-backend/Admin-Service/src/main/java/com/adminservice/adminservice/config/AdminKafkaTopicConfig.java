package com.adminservice.adminservice.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class AdminKafkaTopicConfig {
    @Bean
    public NewTopic projectCreatedTopic() {
        return TopicBuilder.name("project.created").partitions(3).replicas(1).build();
    }

    @Bean
    public NewTopic projectDeletedTopic() {
        return TopicBuilder.name("project.deleted").partitions(3).replicas(1).build();
    }

    @Bean
    public NewTopic projectMemberAddedTopic() {
        return TopicBuilder.name("project.member.added").partitions(3).replicas(1).build();
    }

    @Bean
    public NewTopic authEventsTopic() {
        return TopicBuilder.name("auth.events").partitions(3).replicas(1).build();
    }
}
