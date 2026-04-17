const Sprint = require('../models/Sprint');
const crypto = require('crypto');

class SprintService {
    async createPlannedSprint(projectId, userId) {
        if (!projectId) {
            throw new Error("Project ID cannot be empty");
        }

        const sprintId = "spr_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
        const now = Date.now();
        const twoWeeksInMillis = 14 * 24 * 60 * 60 * 1000;

        const newSprint = new Sprint({
            id: sprintId,
            projectId: projectId,
            status: "PLANNED",
            startTime: now,
            endTime: now + twoWeeksInMillis
        });

        const savedSprint = await newSprint.save();
        console.log(`User ${userId} created new PLANNED sprint ${sprintId} for project ${projectId}`);
        
        return savedSprint;
    }

    async getSprintsForProject(projectId) {
        return await Sprint.find({ projectId });
    }

    async startSprint(projectId, sprintId) {
        // 1. Find any currently ACTIVE sprint and mark COMPLETED
        await Sprint.updateMany({ projectId, status: "ACTIVE" }, { $set: { status: "COMPLETED" } });

        // 2. Find requested PLANNED
        const sprintToStart = await Sprint.findOne({ id: sprintId });
        if (!sprintToStart) throw new Error("Sprint not found");

        const now = Date.now();
        const twoWeeksInMillis = 14 * 24 * 60 * 60 * 1000;

        sprintToStart.status = "ACTIVE";
        sprintToStart.startTime = now;
        sprintToStart.endTime = now + twoWeeksInMillis;

        console.log(`Sprint ${sprintId} started for project ${projectId}`);
        return await sprintToStart.save();
    }
}

module.exports = new SprintService();
