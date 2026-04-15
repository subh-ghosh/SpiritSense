const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const chatRoutes = require('./controllers/ChatController');
const kafkaClient = require('./kafka/kafkaClient');
const { processMessage } = require('./kafka/messageConsumer');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8083;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/chats', chatRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP' });
});

// Database Connection
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: process.env.MONGODB_DB
        });
        console.log('🌱 [MongoDB] Connected successfully');
    } catch (err) {
        console.error('❌ [MongoDB] Connection error:', err);
        process.exit(1);
    }
}

// Start Server and Kafka Consumer
async function main() {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`🚀 [Server] Chat Service running on port ${PORT}`);
    });

    // Start Kafka Consumer in Background
    try {
        await kafkaClient.startConsumer(['CHAT_MESSAGE_SENT'], processMessage);
        console.log('📥 [Kafka] Consumer started for topic: CHAT_MESSAGE_SENT');
    } catch (err) {
        console.error('❌ [Kafka] Failed to start consumer:', err);
    }
}

main().catch(err => {
    console.error('❌ [App] Initialization failed:', err);
});
