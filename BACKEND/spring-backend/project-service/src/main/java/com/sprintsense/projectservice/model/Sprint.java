package com.sprintsense.projectservice.model;

import java.time.Instant;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "sprints")
public class Sprint {
    @Id
    private String mongoId;
    private String sprintId;
    private String projectId;
    private String name;
    private String status;
    private Instant startTime;
    private Instant endTime;
    private Instant createdAt;
}
