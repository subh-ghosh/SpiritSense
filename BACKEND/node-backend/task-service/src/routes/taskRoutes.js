const express = require('express');
const router = express.Router();
const taskController = require('../controllers/TaskController');

router.post('/', taskController.createTask);
router.put('/:taskId/status', taskController.updateStatus);
router.get('/project/:projectId/sprint/:sprintId', taskController.getTasksByProjectAndSprint);
router.get('/:taskId', taskController.getTaskById);
router.get('/project/:projectId', taskController.getTasksByProject);
router.get('/project/:projectId/user/:userId', taskController.getTasksByProjectAndUser);

module.exports = router;
