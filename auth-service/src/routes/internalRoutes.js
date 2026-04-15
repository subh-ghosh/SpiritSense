const express = require('express');
const router = express.Router();
const internalUserController = require('../controllers/InternalUserController');

router.get('/all', internalUserController.getAllUsers);
router.get('/:userId', internalUserController.getUserById);
router.put('/:userId', internalUserController.updateUser);
router.delete('/:userId', internalUserController.deleteUser);

module.exports = router;
