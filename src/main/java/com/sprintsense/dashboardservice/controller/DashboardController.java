package com.sprintsense.dashboardservice.controller;

import com.sprintsense.dashboardservice.model.Report;
import com.sprintsense.dashboardservice.service.HealthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final HealthService healthService;

    public DashboardController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping("/{projectId}/health")
    public ResponseEntity<Report> getHealth(@PathVariable String projectId) {
        Report report = healthService.getReport(projectId);
        if (report == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(report);
    }
}
