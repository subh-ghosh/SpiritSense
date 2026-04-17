require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const redisClient = require('./utils/redis');

const projectRoutes = require('./routes/projectRoutes');
const internalRoutes = require('./routes/internalRoutes');
const kafkaUtils = require('./utils/kafka');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

// Setup MongoDB Connection
mongoose.connect(process.env.SPRING_DATA_MONGODB_URI, {
    dbName: process.env.DATABASE_NAME
})
.then(() => console.log('Connected to MongoDB - project-service'))
.catch(err => console.error('MongoDB connection error:', err));

// Start Kafka Producer & Consumer
kafkaUtils.connectProducer();
kafkaUtils.connectConsumer(['user.status'], async ({ topic, partition, message }) => {
    // ProjectEventConsumer equivalent
    if (topic === 'user.status') {
        try {
            const data = JSON.parse(message.value.toString());
            console.log(`[Kafka] Project Service received user.status event: ${JSON.stringify(data)}`);
            if (data.userId && typeof data.isActive !== 'undefined') {
                await redisClient.set(`user:active:${data.userId}`, data.isActive.toString());
                console.log(`[Redis] Updated active status for user ${data.userId} to ${data.isActive}`);
            }
        } catch (e) {
            console.error('Error processing Kafka message in project-service:', e);
        }
    }
});

// Routes
app.use('/api/projects', projectRoutes);
app.use('/api/internal/projects', internalRoutes);

const PORT = process.env.PORT || 8082;
app.listen(PORT, () => {
    console.log(`project-service listening on port ${PORT}`);
});
