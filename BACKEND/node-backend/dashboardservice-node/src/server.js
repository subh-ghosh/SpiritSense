const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const kafkaClient = require('./kafka/kafkaClient');
const HealthService = require('./services/HealthService');
const DashboardController = require('./controllers/DashboardController');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8088;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routing
app.get('/api/dashboard/:projectId/health', DashboardController.getHealth);

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Start Kafka Consumer
const initKafka = async () => {
    try {
        await kafkaClient.startConsumer(['task-events'], async (topic, payload) => {
            if (topic === 'task-events') {
                const { eventType, projectId } = payload;
                if (projectId && eventType) {
                    await HealthService.processTaskEvent(projectId, eventType);
                }
            }
        });
        console.log('Kafka Consumer started');
    } catch (err) {
        console.error('Error starting Kafka consumer:', err);
    }
};

app.listen(PORT, () => {
    console.log(`Dashboard Service running on port ${PORT}`);
    initKafka();
});
