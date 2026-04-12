package com.sprintsense.dashboardservice.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reports")
public class Report {
    @Id
    private String id;
    private String projectId;
    private double healthScore;
    private String healthStatus;
    private List<Contribution> contribution;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Contribution {
        private String userId;
        private double percent;
    }
}
