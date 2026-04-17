const taskService = require('../services/TaskService');

const isAuthorized = (req) => {
    return process.env.INTERNAL_SECRET === req.header('X-Internal-Secret');
};

exports.getTasksByProject = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const tasks = await taskService.getTasksByProject(req.params.projectId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(500).send(e.message);
    }
};

exports.getTasksByUser = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const tasks = await taskService.getTasksByProjectAndUser(req.params.projectId, req.params.userId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(500).send(e.message);
    }
};

exports.getTasksByProjectAndSprint = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const tasks = await taskService.getTasksByProjectAndSprint(req.params.projectId, req.params.sprintId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};

exports.assignTaskInternal = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const task = await taskService.createTask(req.body);
        return res.status(200).json(task);
    } catch (e) {
        return res.status(500).send(e.message);
    }
};
