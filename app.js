require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const gatewayRoutes = require('./routes/gateway.routes');

const app = express();

// allow react to talk to node
app.use(cors({ 
    origin: process.env.FRONTEND_URL || 'http://localhost:5173', 
    credentials: true ,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
})); 

app.use(express.json());

// Routes
app.use('/api', gatewayRoutes);

const { createProxyMiddleware } = require("http-proxy-middleware");

// OAuth2 special proxy (PATH REWRITE)


// Export for server.js
module.exports = app;