const axios = require('axios');
const redis = require('../config/redis');
const { SERVICE_URLS, INTERNAL_SECRET, REDIS_TTL } = require('../config/constants');

class AdminDashboardService {
    constructor() {
        this.client = axios.create({
            headers: {
                'X-Internal-Secret': INTERNAL_SECRET,
                'Content-Type': 'application/json'
            }
        });
    }

    // ── USERS ───────────────────────────────────────────────────────────────

    async fetchAllUsersSystemWide() {
        const cacheKey = 'admin_all_users_v3';
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log('Fetching all users from Redis (Cache Hit)');
            return JSON.parse(cached);
        }

        console.log('Fetching all users from Auth Service (Cache Miss)');
        const response = await this.client.get(`${SERVICE_URLS.AUTH}/api/internal/users/all`);
        const users = response.data;
        await redis.set(cacheKey, JSON.stringify(users), 'EX', REDIS_TTL);
        return users;
    }

    async updateUser(userId, updatedUser) {
        await this.client.put(`${SERVICE_URLS.AUTH}/api/internal/users/${userId}`, updatedUser);
        await redis.del('admin_all_users_v3');
        console.log(`[Admin] Requested user update for ${userId}`);
    }

    async deleteUser(userId) {
        await this.client.delete(`${SERVICE_URLS.AUTH}/api/internal/users/${userId}`);
        await redis.del('admin_all_users_v3');
        console.log(`[Admin] Requested deletion for user ${userId}`);
    }

    async fetchUserDetails(userId) {
        const cacheKey = `admin_user_details:${userId}`;
        const cached = await redis.get(cacheKey);
        if (cached) return JSON.parse(cached);

        try {
            const response = await this.client.get(`${SERVICE_URLS.AUTH}/api/internal/users/${userId}`);
            const user = response.data;
            await redis.set(cacheKey, JSON.stringify(user), 'EX', REDIS_TTL);
            return user;
        } catch (err) {
            console.error(`Failed to fetch user ${userId}: ${err.message}`);
            return null;
        }
    }

    // ── PROJECTS ────────────────────────────────────────────────────────────

    async fetchAllProjectsSystemWide() {
        const cacheKey = 'admin_all_projects_v3';
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log('Fetching all projects from Redis (Cache Hit)');
            return JSON.parse(cached);
        }

        console.log('Fetching all projects from Project Service (Cache Miss)');
        const response = await this.client.get(`${SERVICE_URLS.PROJECT}/api/internal/projects/all`);
        const projects = response.data;
        await redis.set(cacheKey, JSON.stringify(projects), 'EX', REDIS_TTL);
        return projects;
    }

    // ── MEMBERS ─────────────────────────────────────────────────────────────

    async fetchProjectMembers(projectId) {
        const cacheKey = `admin_project_members:${projectId}`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log(`Fetching members for project ${projectId} from Redis (Cache Hit)`);
            return JSON.parse(cached);
        }

        console.log(`Fetching members for project ${projectId} from Project Service (Cache Miss)`);
        const response = await this.client.get(`${SERVICE_URLS.PROJECT}/api/internal/projects/${projectId}/members`);
        const members = response.data;

        for (const member of members) {
            const userDetails = await this.fetchUserDetails(member.userId);
            if (userDetails) {
                member.username = userDetails.username;
                member.email = userDetails.email;
            } else {
                member.username = 'Unknown User';
                member.email = 'N/A';
            }
        }

        await redis.set(cacheKey, JSON.stringify(members), 'EX', REDIS_TTL);
        return members;
    }

    async updateMemberRole(projectId, userId, newRole) {
        await this.client.put(`${SERVICE_URLS.PROJECT}/api/internal/projects/${projectId}/members/${userId}/role?role=${newRole}`);
        await redis.del(`admin_project_members:${projectId}`);
        console.log(`[Admin] Requested role update for user ${userId} in project ${projectId} to ${newRole}`);
    }

    async removeMemberFromProject(projectId, userId) {
        await this.client.delete(`${SERVICE_URLS.PROJECT}/api/internal/projects/${projectId}/members/${userId}`);
        await redis.del(`admin_project_members:${projectId}`);
        console.log(`[Admin] Requested removal of user ${userId} from project ${projectId}`);
    }

    // ── SPRINTS ─────────────────────────────────────────────────────────────

    async fetchProjectSprints(projectId) {
        const cacheKey = `admin_project_sprints_v2:${projectId}`;
        const cached = await redis.get(cacheKey);
        if (cached) return JSON.parse(cached);

        try {
            const response = await this.client.get(`${SERVICE_URLS.PROJECT}/api/internal/projects/${projectId}/sprints`);
            const sprints = response.data;
            await redis.set(cacheKey, JSON.stringify(sprints), 'EX', REDIS_TTL);
            return sprints;
        } catch (err) {
            console.error(`Failed to fetch sprints for project ${projectId}: ${err.message}`);
            return [];
        }
    }

    // ── TASKS ───────────────────────────────────────────────────────────────

    async fetchSprintTasks(projectId, sprintId) {
        const cacheKey = `admin_sprint_tasks:${sprintId}`;
        const cached = await redis.get(cacheKey);
        if (cached) return JSON.parse(cached);

        try {
            const response = await this.client.get(`${SERVICE_URLS.TASK}/api/internal/tasks/project/${projectId}/sprint/${sprintId}`);
            const tasks = response.data;
            await redis.set(cacheKey, JSON.stringify(tasks), 'EX', REDIS_TTL);
            return tasks;
        } catch (err) {
            console.error(`Failed to fetch tasks for sprint ${sprintId}: ${err.message}`);
            return [];
        }
    }
}

module.exports = new AdminDashboardService();
