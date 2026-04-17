# SpiritSense

SpiritSense is a full stack collaborative project management platform built to help teams plan, execute, and monitor software projects in one connected workspace. Instead of spreading communication, sprint planning, task tracking, and reporting across multiple disconnected tools, SpiritSense brings those workflows together into a single integrated system.

The platform combines secure authentication, project creation, member management, sprint planning, task assignment, real-time chat, analytics dashboards, and administrative monitoring. Its goal is not only to store project data, but to improve project awareness by making responsibilities, progress, collaboration, and project health visible throughout the full workflow.

## Contributions

The project was developed as a team effort, with major contributions aligned to the current module structure of the repository.

- **[sanket-hasher](https://github.com/sanket-hasher)** contributed to the authentication flow and major backend service foundations, including the auth service, dashboard-related backend work, and core platform integration.
- **[Parth-kn](https://github.com/Parth-kn)** contributed to the admin module, including administrative monitoring, user/project management flows, and related backend service work.
- **[dishikajain](https://github.com/dishikajain)** contributed to the task management module, including task-service functionality and task execution workflows.
- **[ISharmaCodes](https://github.com/ISharmaCodes)** contributed to the project management module, including project-service functionality, workspace operations, and sprint-related project flows.
- **[subh-ghosh](https://github.com/subh-ghosh)** contributed to the chat and collaboration workflow, frontend integration, repository consolidation, documentation alignment, and overall project assembly into the final monorepo structure.

In the current monorepo:

- `auth-service` and major backend platform setup reflect Sanket Dey’s contributions.
- `Admin-Service` reflects Parth’s contributions.
- `task-service` corresponds to Dishika Jain’s contribution area.
- `project-service` corresponds to Isha Sharma’s contribution area.
- `chat-service`, frontend alignment, documentation packaging, and final repository organization reflect Subarta Ghosh’s contribution area.

## Problem Statement

In many student and small-team software projects, collaboration becomes fragmented across separate tools for chat, notes, sprint plans, and progress tracking. This creates confusion because team members may not know which work is active, who owns a specific task, which tasks are blocked, or whether the project is moving according to plan.

SpiritSense addresses this by providing one centralized collaboration platform where users can manage projects, sprints, tasks, communication, and reporting without leaving the system. The project is especially relevant in academic and fast-moving team environments where requirements change frequently, deadlines are short, and teams often work asynchronously.

## Objectives

- Provide a complete and secure user access flow with registration, login, password recovery, OTP verification, and password update.
- Support project-level collaboration through project creation, project retrieval, and member management.
- Enable sprint-based execution through planned and active sprint workflows.
- Support task-level execution with assignment, tracking, and status updates.
- Provide real-time communication and reporting through sprint chatrooms, dashboards, and admin panels.
- Demonstrate a complete full stack workflow across frontend, backend, persistence, and live interaction.

## Core Modules

- Authentication
  Secure user access, current-user retrieval, password recovery, OTP verification, and account support.

- Projects
  Workspace creation, project listing, project membership, archive control, and workspace entry.

- Sprints
  Time-boxed planning and sprint lifecycle management for structured execution.

- Tasks
  Task creation, assignment, ownership, priority, and status-based progress tracking.

- Chat
  Real-time sprint communication integrated directly into project execution.

- Dashboard and Admin
  Health monitoring, analytics, reporting, and administrative oversight of users and projects.

## End-to-End Workflow

The SpiritSense workflow begins with authentication. Once a user enters the system, they reach the projects dashboard, where they can create or open a workspace. Project owners can add team members, create planned sprints, and activate sprints for execution. Inside the active project workspace, team members work with assigned tasks, update task statuses, and communicate in the sprint chatroom. Dashboards and admin panels then provide summarized visibility into project health, task progress, user activity, and reporting outcomes.

This connected flow is one of the strongest parts of the project because every major feature leads naturally into the next, from onboarding to execution to monitoring.

## Technology Stack

- Frontend: React, Vite
- Backend: Node.js, Express
- Additional backend stack: Spring Boot service layer for selected backend services
- Database: MongoDB
- Real-time communication: Socket.IO
- Documentation: Project report and feature screenshots included in the repository

Together, these technologies create a practical full stack environment where the frontend handles user interaction, the backend exposes modular APIs, MongoDB stores persistent state, and Socket.IO enables live collaboration behavior.

## Repository Structure

```text
SpiritSense/
├── FRONTEND/
│   └── Frontend_Collaborative_Project_Management/
├── BACKEND/
│   ├── node-backend/
│   ├── Node_Backend_Collaborative_Project_Management_Website/
│   └── spring-backend/
│       ├── auth-service/
│       ├── chat-service/
│       ├── DashboardService/
│       ├── Admin-Service/
│       ├── project-service/
│       └── task-service/
└── DOCUMENTATION/
```

## Included Services

- Frontend application for user and admin workflows
- Node backend services for authentication, projects, tasks, chat, dashboard, and admin operations
- Spring backend services for authentication, chat, dashboard, and admin operations
- Placeholder or scaffold Spring services for `project-service` and `task-service` until original private sources are available

## Documentation Basis

This repository overview is aligned with the final project documentation contained in:

- `DOCUMENTATION/SprintSense_Final_Review_Course_Format.pdf`

That document covers:

- detailed problem statement
- objectives
- software requirements
- UI design
- layout design
- source code overview
- MongoDB schema design
- execution screenshots
- conclusion and future work

## Conclusion

SpiritSense is a complete collaborative project management platform that brings authentication, project workspaces, sprint planning, task execution, real-time communication, reporting, and administrative oversight into one connected application. It is both an implementation project and a presentation-ready academic submission, demonstrating a full stack workflow across interface design, backend routing, persistence, and module coordination.

## Future Work

Future improvements can include richer notifications, stronger role management, better dependency tracking, exportable reports, more advanced dashboard visualizations, deeper collaboration intelligence, and stronger deployment readiness. These additions would make the platform more useful in larger team settings while preserving the current modular design.
