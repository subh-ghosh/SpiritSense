const express = require('express');
const router = express.Router();
const ChatService = require('../services/ChatService');

router.get('/:sprintId/messages', async (req, res) => {
    try {
        const messages = await ChatService.getMessages(req.params.sprintId);
        res.status(200).json(messages);
    } catch (err) {
        console.error('API Error (GET):', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.post('/:sprintId/messages', async (req, res) => {
    try {
        const message = await ChatService.sendMessage(req.params.sprintId, req.body);
        res.status(201).json(message);
    } catch (err) {
        console.error('API Error (POST):', err);
        if (err.message === 'Real-time system unavailable') {
            res.status(503).json({ error: err.message });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
});

module.exports = router;
