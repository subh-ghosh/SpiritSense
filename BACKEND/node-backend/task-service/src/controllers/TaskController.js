const taskService = require('../services/TaskService');

exports.createTask = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send("Unauthorized: Missing X-User-Id header");

    try {
        const task = await taskService.createTask(req.body);
        return res.status(200).json(task);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};

exports.updateStatus = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send("Unauthorized");

    try {
        const updated = await taskService.updateStatus(req.params.taskId, req.body.status);
        return res.status(200).json(updated);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};

exports.getTasksByProjectAndSprint = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send("Unauthorized");

    try {
        const tasks = await taskService.getTasksByProjectAndSprint(req.params.projectId, req.params.sprintId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};

exports.getTaskById = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send();

    try {
        const task = await taskService.getTaskById(req.params.taskId);
        return res.status(200).json(task);
    } catch (e) {
        return res.status(404).send(e.message);
    }
};

exports.getTasksByProject = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send();

    try {
        const tasks = await taskService.getTasksByProject(req.params.projectId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};

exports.getTasksByProjectAndUser = async (req, res) => {
    const userId = req.header('X-User-Id');
    if (!userId) return res.status(403).send("Unauthorized");

    try {
        const tasks = await taskService.getTasksByProjectAndUser(req.params.projectId, req.params.userId);
        return res.status(200).json(tasks);
    } catch (e) {
        return res.status(400).send(e.message);
    }
};
