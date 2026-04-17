const Task = require('../models/Task');
const TaskDependency = require('../models/TaskDependency');
const projectIntegrationService = require('./ProjectIntegrationService');
const kafkaUtils = require('../utils/kafka');
const crypto = require('crypto');
const redisClient = require('../utils/redis');

class TaskService {
    async createTask(req) {
        console.log(`Received request to create task for project ${req.projectId} and user ${req.ownerId}`);
        try {
            if (!req.projectId || !req.ownerId) throw new Error("ProjectId and OwnerId are required");

            const members = await projectIntegrationService.getProjectMembers(req.projectId);
            const validUser = members.some(m => m.userId === req.ownerId);

            if (!validUser) {
                console.error(`User ${req.ownerId} is not part of project ${req.projectId}`);
                throw new Error("User is not a member of this project");
            }

            const taskId = "tsk_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
            
            const task = new Task({
                id: taskId,
                sprintId: req.sprintId,
                projectId: req.projectId,
                title: req.title,
                description: req.description,
                priority: req.priority || "MEDIUM",
                ownerId: req.ownerId,
                status: "PLANNED",
                startTime: req.startTime,
                endTime: req.endTime,
                updatedAt: Date.now()
            });

            const saved = await task.save();
            console.log(`Task created successfully with id ${saved.id}`);

            await this.cacheTask(saved);
            await kafkaUtils.publishEvent("TASK_CREATED", saved);

            return saved;
        } catch (e) {
            console.error("Task creation failed:", e.message);
            throw new Error("Failed to assign task: " + e.message);
        }
    }

    async updateStatus(taskId, newStatus) {
        console.log(`Updating task ${taskId} to status ${newStatus}`);
        try {
            if (!taskId || !newStatus) throw new Error("TaskId and status are required");
            newStatus = newStatus.toUpperCase();

            const task = await Task.findOne({ id: taskId });
            if (!task) throw new Error("Task not found");

            if (newStatus === "ACTIVE") {
                const deps = await TaskDependency.find({ taskId });
                for (const dep of deps) {
                    const parent = await Task.findOne({ id: dep.dependsOnTaskId });
                    if (!parent) throw new Error("Dependency task not found");
                    if (parent.status !== "DONE") {
                        console.warn(`Dependency not completed for task ${taskId}`);
                        throw new Error("Dependency not completed");
                    }
                }
            }

            task.status = newStatus;
            task.updatedAt = Date.now();
            const updated = await task.save();

            await this.cacheTask(updated);

            if (newStatus === "ACTIVE") await kafkaUtils.publishEvent("TASK_STARTED", updated);
            else if (newStatus === "WAITING") await kafkaUtils.publishEvent("TASK_BLOCKED", updated);
            else if (newStatus === "DONE") await kafkaUtils.publishEvent("TASK_COMPLETED", updated);

            return updated;
        } catch (e) {
            console.error("Update failed:", e.message);
            throw new Error("Failed to update task: " + e.message);
        }
    }

    async cacheTask(task) {
        await redisClient.setex(`task::${task.id}`, 600, JSON.stringify(task));
        console.debug(`Caching task ${task.id}`);
        return task;
    }

    async getTaskById(taskId) {
        console.log(`Fetching task ${taskId}`);
        try {
            let cached = await redisClient.get(`task::${taskId}`);
            if (cached) return JSON.parse(cached);

            const task = await Task.findOne({ id: taskId });
            if (!task) throw new Error("Task not found");

            await this.cacheTask(task);
            return task;
        } catch (e) {
            console.error("Fetch failed:", e.message);
            throw new Error(e.message);
        }
    }

    async getTasksByProject(projectId) {
        console.log(`Fetching tasks for project ${projectId}`);
        try {
            if (!projectId) throw new Error("ProjectId required");
            return await Task.find({ projectId });
        } catch (e) {
            console.error("Fetch project tasks failed:", e.message);
            throw new Error(e.message);
        }
    }

    async getTasksByProjectAndUser(projectId, userId) {
        console.log(`Fetching tasks for user ${userId} in project ${projectId}`);
        try {
            if (!projectId || !userId) throw new Error("ProjectId and UserId required");
            return await Task.find({ projectId, ownerId: userId });
        } catch (e) {
            console.error("Fetch user tasks failed:", e.message);
            throw new Error(e.message);
        }
    }

    async getTasksByProjectAndSprint(projectId, sprintId) {
        console.log(`Fetching tasks for project ${projectId} and sprint ${sprintId}`);
        try {
            if (!projectId || !sprintId) throw new Error("ProjectId and SprintId required");
            return await Task.find({ projectId, sprintId });
        } catch (e) {
            console.error("Failed to fetch sprint tasks:", e.message);
            throw new Error(e.message);
        }
    }
}

module.exports = new TaskService();
