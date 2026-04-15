const projectService = require('../services/ProjectService');
const sprintService = require('../services/SprintService');
const Sprint = require('../models/Sprint');

exports.getProjectMembers = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).json({ error: "Unauthorized: Missing User ID" });

        const enrichedMembers = await projectService.getProjectMembersWithProfiles(req.params.projectId, userId);
        return res.status(200).json(enrichedMembers);
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message || "Failed to fetch members" });
    }
};

exports.createProject = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).send();

        const response = await projectService.createProject(req.body, userId);
        return res.status(201).json(response);
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.addMember = async (req, res) => {
    try {
        const member = await projectService.addMember(req.params.projectId, req.body);
        return res.status(201).json(member);
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).send();

        const projects = await projectService.getProjectsForUser(userId);
        return res.status(200).json(projects);
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).send();

        await projectService.deleteProject(req.params.projectId, userId);
        return res.status(204).send();
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.getProjectSprints = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).send();

        const sprints = await Sprint.find({ projectId: req.params.projectId });
        return res.status(200).json(sprints);
    } catch (e) {
        return res.status(500).json({ error: e.message });
    }
};

exports.createPlannedSprint = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).json({ error: "Unauthorized: Missing User ID" });

        const newSprint = await sprintService.createPlannedSprint(req.params.projectId, userId);
        return res.status(201).json(newSprint);
    } catch (e) {
        const status = e.message.includes("Project ID cannot be empty") ? 400 : 500;
        return res.status(status).json({ error: e.message });
    }
};

exports.startSprint = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).json({ error: "Unauthorized: Missing User ID" });

        const startedSprint = await sprintService.startSprint(req.params.projectId, req.params.sprintId);
        return res.status(200).json(startedSprint);
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.archiveProject = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).json({ error: "Unauthorized: Missing User ID" });

        await projectService.archiveProject(req.params.projectId, userId);
        return res.status(200).json({ message: "Project archived successfully" });
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};

exports.unarchiveProject = async (req, res) => {
    try {
        const userId = req.header('X-User-Id');
        if (!userId) return res.status(401).json({ error: "Unauthorized: Missing User ID" });

        await projectService.unarchiveProject(req.params.projectId, userId);
        return res.status(200).json({ message: "Project unarchived successfully" });
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
};
