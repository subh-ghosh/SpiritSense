const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectMember');
const Sprint = require('../models/Sprint');
const kafkaUtils = require('../utils/kafka');
const { sendEmail } = require('./EmailService');
const redisClient = require('../utils/redis');
const crypto = require('crypto');
const axios = require('axios'); // For S2S calls

class ProjectService {
    async createProject(request, userId) {
        // Real-time Async Security Check via Redis
        const isActiveStr = await redisClient.get("user:active:" + userId);
        if (isActiveStr === "false") {
            const err = new Error("Account has been deactivated.");
            err.status = 403;
            throw err;
        }

        const projectId = "prj_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
        const memberId  = "mem_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
        const now = Date.now();

        console.debug(`Creating project '${request.name}' for user ${userId}`);

        const project = new Project({
            id: projectId, name: request.name, createdBy: userId, createdAt: now, isArchived: false
        });
        await project.save();

        const ownerMembership = new ProjectMember({
            id: memberId, projectId, userId, role: "OWNER", joinedAt: now
        });
        await ownerMembership.save();

        const sprintId = "spr_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
        const twoWeeksInMillis = 14 * 24 * 60 * 60 * 1000;
        
        const initialSprint = new Sprint({
            id: sprintId, projectId, status: "ACTIVE", startTime: now, endTime: now + twoWeeksInMillis
        });
        await initialSprint.save();
        console.log(`Initialized default Sprint ${sprintId} for project ${projectId}`);

        // Evict Cache
        await redisClient.del(`user-projects::${userId}`);

        const event = {
            projectId: projectId, name: request.name, createdBy: userId, createdAt: now
        };
        await kafkaUtils.publishEvent(kafkaUtils.PROJECT_CREATED_TOPIC, projectId, event);

        return {
            id: projectId, name: project.name, createdBy: userId,
            createdAt: now, archived: false, userRole: "OWNER"
        };
    }

    async getProjectMembersWithProfiles(projectId, requestingUserId) {
        const exists = await ProjectMember.exists({ projectId, userId: requestingUserId });
        if (!exists) {
            const err = new Error("Access Denied: You are not in this project.");
            err.status = 403;
            throw err;
        }
        return await this.fetchAndEnrichProjectMembers(projectId);
    }

    async fetchAndEnrichProjectMembers(projectId) {
        // Check cache
        const cacheKey = `project-members-profiles::${projectId}`;
        const cached = await redisClient.get(cacheKey);
        if (cached) return JSON.parse(cached);

        console.log(`Cache MISS - Fetching members and enriching with Auth Service for project: ${projectId}`);
        const rawMembers = await ProjectMember.find({ projectId });
        
        const enrichedMembers = await Promise.all(rawMembers.map(async (member) => {
            const dto = {
                userId: member.userId, role: member.role, joinedAt: member.joinedAt,
                username: "Unknown User", email: "No email", profilePhotoUrl: null
            };

            try {
                const url = `${process.env.SPRINTSENSE_SERVICE_AUTH_URL || 'http://localhost:8080'}/api/internal/users/${member.userId}`;
                const response = await axios.get(url, {
                    headers: { "X-Internal-Secret": process.env.INTERNAL_SECRET }
                });
                if (response.data) {
                    dto.username = response.data.username;
                    dto.email = response.data.email;
                    dto.profilePhotoUrl = response.data.profilePhotoUrl;
                }
            } catch (e) {
                console.warn(`Could not fetch profile for user ${member.userId}: ${e.message}`);
            }
            return dto;
        }));

        await redisClient.setex(cacheKey, 60, JSON.stringify(enrichedMembers)); // Default TTL
        return enrichedMembers;
    }

    async addMember(projectId, request) {
        const project = await Project.findOne({ id: projectId });
        if (!project) {
            const err = new Error("Project not found");
            err.status = 404; throw err;
        }

        const exists = await ProjectMember.exists({ projectId, userId: request.userId });
        if (exists) {
            const err = new Error("User is already a member");
            err.status = 409; throw err;
        }

        const memberId = "mem_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
        const now = Date.now();

        const member = new ProjectMember({
            id: memberId, projectId, userId: request.userId, role: request.role, joinedAt: now
        });
        await member.save();

        // Evict caches
        await redisClient.del(`user-projects::${request.userId}`);
        await redisClient.del(`project-members-profiles::${projectId}`);

        const event = {
            projectId, userId: request.userId, role: request.role, addedAt: now
        };
        await kafkaUtils.publishEvent(kafkaUtils.MEMBER_ADDED_TOPIC, projectId, event);

        try {
            const subject = "You've been added to a project on SprintSense";
            const body = `<div style='font-family: Arial, sans-serif; max-width: 600px;'>` +
                `<h2 style='color: #4f46e5;'>You've been added to a project!</h2>` +
                `<p>Hi there,</p>` +
                `<p><b>${request.addedByName}</b> has added you to the project ` +
                `<b>${project.name}</b> on SprintSense.</p>` +
                `<p>Your role: <b>${request.role}</b></p>` +
                `<br/><p>Log in to SprintSense to start collaborating.</p>` +
                `<hr style='border:none;border-top:1px solid #e2e8f0;margin:24px 0'/>` +
                `<p style='color:#94a3b8;font-size:12px;'>SprintSense — The first coordination observatory for real-time teams.</p>` +
                `</div>`;

            await sendEmail(request.email, subject, body);
        } catch (e) {
            // Ignored as per java logic
        }

        return member;
    }

    async getProjectsForUser(userId) {
        const cacheKey = `user-projects::${userId}`;
        const cached = await redisClient.get(cacheKey);
        if (cached) return JSON.parse(cached);

        console.debug(`Cache MISS — fetching projects from MongoDB for user ${userId}`);
        const memberships = await ProjectMember.find({ userId });
        
        const projects = [];
        for (const membership of memberships) {
            const project = await Project.findOne({ id: membership.projectId });
            if (project) {
                projects.push({
                    id: project.id, name: project.name, createdBy: project.createdBy,
                    createdAt: project.createdAt, archived: project.isArchived, userRole: membership.role
                });
            }
        }
        
        await redisClient.setex(cacheKey, 60, JSON.stringify(projects));
        return projects;
    }

    async deleteProject(projectId, userId) {
        const project = await Project.findOne({ id: projectId });
        if (!project) {
            const err = new Error("Project not found"); err.status = 404; throw err;
        }

        if (project.createdBy !== userId) {
            const err = new Error("Only the project owner can delete this project"); err.status = 403; throw err;
        }

        await ProjectMember.deleteMany({ projectId });
        await Sprint.deleteMany({ projectId });
        await Project.deleteOne({ id: projectId });

        console.log(`Project ${projectId} deleted by user ${userId}`);

        // Evict
        await redisClient.del(`user-projects::${userId}`);

        await kafkaUtils.publishEvent("project.deleted", projectId, { projectId, deletedBy: userId });
    }

    async updateMemberRole(projectId, userId, newRole) {
        const member = await ProjectMember.findOne({ projectId, userId });
        if (!member) {
            const err = new Error("Member not found in project"); err.status = 404; throw err;
        }

        member.role = newRole;
        await member.save();

        await kafkaUtils.publishEvent("project.member.updated", projectId, {
            projectId, userId, role: newRole, updatedAt: Date.now()
        });
    }

    async removeMember(projectId, userId) {
        const member = await ProjectMember.findOne({ projectId, userId });
        if (!member) {
            const err = new Error("Member not found in project"); err.status = 404; throw err;
        }

        await ProjectMember.deleteOne({ _id: member._id });

        await redisClient.del(`user-projects::${userId}`);
        await redisClient.del(`project-members-profiles::${projectId}`);

        await kafkaUtils.publishEvent("project.member.removed", projectId, {
            projectId, userId, removedAt: Date.now()
        });
    }

    async archiveProject(projectId, userId) {
        const member = await ProjectMember.findOne({ projectId, userId });
        if (!member || member.role !== "OWNER") {
            const err = new Error("Only the project OWNER can archive the project"); err.status = 403; throw err;
        }

        const project = await Project.findOne({ id: projectId });
        if (!project) { const err = new Error("Project not found"); err.status = 404; throw err; }

        project.isArchived = true;
        await project.save();

        await redisClient.del(`user-projects::${userId}`);
        await redisClient.del(`project-details::${projectId}`);

        const payload = JSON.stringify({ eventType: "PROJECT_ARCHIVED", projectId, userId, timestamp: Date.now() });
        await kafkaUtils.publishEvent("project-lifecycle-events", projectId, payload);
    }

    async unarchiveProject(projectId, userId) {
        const member = await ProjectMember.findOne({ projectId, userId });
        if (!member || member.role !== "OWNER") {
            const err = new Error("Only the project OWNER can unarchive the project"); err.status = 403; throw err;
        }

        const project = await Project.findOne({ id: projectId });
        if (!project) { const err = new Error("Project not found"); err.status = 404; throw err; }

        project.isArchived = false;
        await project.save();

        await redisClient.del(`user-projects::${userId}`);
        await redisClient.del(`project-details::${projectId}`);

        const payload = JSON.stringify({ eventType: "PROJECT_UNARCHIVED", projectId, userId, timestamp: Date.now() });
        await kafkaUtils.publishEvent("project-lifecycle-events", projectId, payload);
    }
}

module.exports = new ProjectService();
