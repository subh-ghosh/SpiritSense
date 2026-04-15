const dashboardService = require('../services/AdminDashboardService');

class AdminDashboardController {
    // ── USERS ENDPOINTS ──

    async getAllUsers(req, res) {
        try {
            const users = await dashboardService.fetchAllUsersSystemWide();
            return res.status(200).json(users);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async updateUser(req, res) {
        try {
            const { userId } = req.params;
            const updatedUser = req.body;
            await dashboardService.updateUser(userId, updatedUser);
            return res.status(200).json({ message: 'User updated successfully' });
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async deleteUser(req, res) {
        try {
            const { userId } = req.params;
            await dashboardService.deleteUser(userId);
            return res.status(200).json({ message: 'User deleted successfully' });
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    // ── PROJECTS ENDPOINTS ──

    async getAllProjects(req, res) {
        try {
            const projects = await dashboardService.fetchAllProjectsSystemWide();
            return res.status(200).json(projects);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    // ── MEMBERS ENDPOINTS ──

    async getProjectMembers(req, res) {
        try {
            const { projectId } = req.params;
            const members = await dashboardService.fetchProjectMembers(projectId);
            return res.status(200).json(members);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async updateRole(req, res) {
        try {
            const { projectId, userId } = req.params;
            const { role } = req.query;
            await dashboardService.updateMemberRole(projectId, userId, role);
            return res.status(200).json({ message: 'Role updated successfully' });
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async removeMember(req, res) {
        try {
            const { projectId, userId } = req.params;
            await dashboardService.removeMemberFromProject(projectId, userId);
            return res.status(200).json({ message: 'Member removed successfully' });
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    // ── SPRINTS & TASKS ENDPOINTS ──

    async getProjectSprints(req, res) {
        try {
            const { projectId } = req.params;
            const sprints = await dashboardService.fetchProjectSprints(projectId);
            return res.status(200).json(sprints);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async getSprintTasks(req, res) {
        try {
            const { projectId, sprintId } = req.params;
            const tasks = await dashboardService.fetchSprintTasks(projectId, sprintId);
            return res.status(200).json(tasks);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }
}

module.exports = new AdminDashboardController();
