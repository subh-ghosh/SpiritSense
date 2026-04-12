const express = require('express');
const router = express.Router();
const axios = require('axios');
const { handleGoogleCallback, logout } = require('../controller/auth.controller');
require('dotenv').config();
router.use((req, res, next) => {
    if (req.originalUrl.includes('/internal/')) {
        console.warn(`[SECURITY] Blocked external internal access attempt: ${req.originalUrl}`);
        return res.status(403).json({ error: "Access Denied: Internal Endpoints are protected." });
    }
    next();
});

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
        console.error("Project Gateway Error:", error.message, error.code, error.response?.status, error.response?.data);
        res.status(error.response?.status || 500).json(error.response?.data);
    }
});

// ---------------- PROJECTS ----------------
router.use('/projects', async (req, res) => {
    try {
        const targetUrl = `${process.env.PROJECT_SERVICE_URL}${req.originalUrl}`;
        console.log("Calling Spring at:", targetUrl);
        console.log("PROJECT_SERVICE_URL env:", process.env.PROJECT_SERVICE_URL);
        // console.log(req.body);


        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': req.headers['x-user-id'] // extracted by  middleware
            }
        });

        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("Project Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
});

router.use('/tasks', async (req, res) => {
    try {
        const targetUrl = `${process.env.WORK_SERVICE_URL}${req.originalUrl}`;
        console.log("Calling Spring at:", targetUrl);
        console.log("WORK_SERVICE_URL env:", process.env.WORK_SERVICE_URL);
        // console.log(req.body);


        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': req.headers['x-user-id'] // extracted by  middleware
            }
        });

        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("WORK Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
});

router.use('/admin', async (req, res) => {
    try {
        // Load base URL from environment
        const targetUrl = `${process.env.ADMIN_SERVICE_URL}${req.originalUrl}`;
        console.log("Calling Admin Service at:", targetUrl);
        console.log("ADMIN_SERVICE_URL env:", process.env.ADMIN_SERVICE_URL);

        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                'Content-Type': 'application/json'
                // No X-User-Id header required for admin routes
            }
        });

        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("Admin Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
});

router.use('/chats', async (req, res) => {
    try {
        const targetUrl = `${process.env.CHAT_SERVICE_URL || 'http://localhost:8090'}${req.originalUrl}`;
        console.log("Calling Chat Service at:", targetUrl);
        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': req.headers['x-user-id']
            }
        });
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("Chat Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
});

router.use('/dashboard', async (req, res) => {
    try {
        const targetUrl = `${process.env.DASHBOARD_SERVICE_URL || 'http://localhost:8088'}${req.originalUrl}`;
        console.log("Calling Dashboard Service at:", targetUrl);
        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': req.headers['x-user-id']
            }
        });
        res.status(response.status).json(response.data);
    } catch (error) {
        console.error("Dashboard Gateway Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
});

module.exports = router;