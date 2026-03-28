package com.sprintsense.project_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.annotation.sql.DataSourceDefinition;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Document(collection = "projects")
@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class Project {

    @Id
    private String id;
    private String name;
    private String createdBy;
    private long createdAt;
    private boolean isArchived;

}