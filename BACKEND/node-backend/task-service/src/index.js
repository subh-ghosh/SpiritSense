require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const taskRoutes = require('./routes/taskRoutes');
const internalRoutes = require('./routes/internalRoutes');
const kafkaUtils = require('./utils/kafka');
require('./utils/redis'); // Launch connection log

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

// Setup MongoDB Connection
mongoose.connect(process.env.SPRING_DATA_MONGODB_URI, {
    dbName: process.env.DATABASE_NAME
})
.then(() => console.log('Connected to MongoDB - task-service'))
.catch(err => console.error('MongoDB connection error:', err));

kafkaUtils.connectProducer();

// Only producer for tasks (as per TaskEventProducer)
// Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/internal/tasks', internalRoutes);

const PORT = process.env.PORT || 8087;
app.listen(PORT, () => {
    console.log(`task-service listening on port ${PORT}`);
});
