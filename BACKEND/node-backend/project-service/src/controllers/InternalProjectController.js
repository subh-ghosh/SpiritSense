const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectMember');
const Sprint = require('../models/Sprint');
const projectService = require('../services/ProjectService');

const isAuthorized = (req) => {
    return process.env.INTERNAL_SECRET === req.header('X-Internal-Secret');
};

exports.getAllProjects = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const projects = await Project.find();
        return res.status(200).json(projects);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.getProjectById = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const project = await Project.findOne({ id: req.params.projectId });
        if (!project) return res.status(404).send();
        return res.status(200).json(project);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.getProjectMembers = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const members = await ProjectMember.find({ projectId: req.params.projectId });
        return res.status(200).json(members);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.updateMemberRole = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        await projectService.updateMemberRole(req.params.projectId, req.params.userId, req.query.role);
        return res.status(200).send();
    } catch (e) {
        return res.status(e.status || 500).send();
    }
};

exports.removeMember = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        await projectService.removeMember(req.params.projectId, req.params.userId);
        return res.status(204).send();
    } catch (e) {
        return res.status(e.status || 500).send();
    }
};

exports.getProjectSprints = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const sprints = await Sprint.find({ projectId: req.params.projectId });
        return res.status(200).json(sprints);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.getSprintById = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const sprint = await Sprint.findOne({ id: req.params.sprintId });
        if (!sprint) return res.status(404).send();
        return res.status(200).json(sprint);
    } catch (e) {
        return res.status(500).send();
    }
};
