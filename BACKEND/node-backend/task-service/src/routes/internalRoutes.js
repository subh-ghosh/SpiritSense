const express = require('express');
const router = express.Router();
const internalTaskController = require('../controllers/InternalTaskController');

router.get('/project/:projectId', internalTaskController.getTasksByProject);
router.get('/project/:projectId/user/:userId', internalTaskController.getTasksByUser);
router.get('/project/:projectId/sprint/:sprintId', internalTaskController.getTasksByProjectAndSprint);
router.post('/', internalTaskController.assignTaskInternal);

module.exports = router;
