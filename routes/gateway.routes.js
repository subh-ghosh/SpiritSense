const express = require('express');
const router = express.Router();
const axios = require('axios');
const { handleGoogleCallback, logout } = require('../controller/auth.controller');

router.get('/auth/google/callback', handleGoogleCallback);
router.post('/auth/logout', logout);
router.get("/auth/oauth2/authorization/google", (req, res) => {
  res.redirect(`${process.env.AUTH_SERVICE_URL || "http://localhost:8080"}/oauth2/authorization/google`);
});
router.use('/auth', async (req, res) => {
    try {
        const targetUrl = `${process.env.AUTH_SERVICE_URL}${req.originalUrl}`;
        
        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: { 
                'Content-Type': 'application/json',
                'Cookie': req.headers.cookie || '' // Forward existing cookies to Spring
            },
            withCredentials: true // Important for Axios to handle cookies
        });

        // 1. EXTRACT COOKIES FROM SPRING RESPONSE
        const cookies = response.headers['set-cookie'];
        if (cookies) {
            // 2. PASS THE COOKIES BACK TO REACT
            res.setHeader('set-cookie', cookies);
        }

        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data);
    }
});

module.exports = router;