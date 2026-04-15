const express = require('express');
const router = express.Router();
const internalProjectController = require('../controllers/InternalProjectController');

router.get('/all', internalProjectController.getAllProjects);
router.get('/:projectId', internalProjectController.getProjectById);
router.get('/:projectId/members', internalProjectController.getProjectMembers);
router.put('/:projectId/members/:userId/role', internalProjectController.updateMemberRole);
router.delete('/:projectId/members/:userId', internalProjectController.removeMember);
router.get('/:projectId/sprints', internalProjectController.getProjectSprints);
router.get('/sprints/:sprintId', internalProjectController.getSprintById);

module.exports = router;
