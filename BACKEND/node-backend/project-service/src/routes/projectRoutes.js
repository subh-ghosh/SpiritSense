const express = require('express');
const router = express.Router();
const projectController = require('../controllers/ProjectController');

router.get('/:projectId/members', projectController.getProjectMembers);
router.post('', projectController.createProject);
router.post('/:projectId/members', projectController.addMember);
router.get('', projectController.getProjects);
router.delete('/:projectId', projectController.deleteProject);

router.get('/:projectId/sprints', projectController.getProjectSprints);
router.post('/:projectId/sprints', projectController.createPlannedSprint);
router.put('/:projectId/sprints/:sprintId/start', projectController.startSprint);

router.put('/:projectId/archive', projectController.archiveProject);
router.put('/:projectId/unarchive', projectController.unarchiveProject);

module.exports = router;
