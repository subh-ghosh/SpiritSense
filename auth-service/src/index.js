require('dotenv').config({ path: __dirname + '/../.env' });
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const internalRoutes = require('./routes/internalRoutes');
const kafkaUtils = require('./utils/kafka');
require('./utils/redis'); // Just to launch the connection log

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true })); // Adjust CORS later if necessary

// Setup MongoDB Connection
mongoose.connect(process.env.SPRING_DATA_MONGODB_URI, {
    dbName: process.env.DATABASE_NAME
})
.then(() => console.log('Connected to MongoDB - auth-service'))
.catch(err => console.error('MongoDB connection error:', err));

// Start Kafka Producer
kafkaUtils.connectProducer();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/internal/users', internalRoutes);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`auth-service listening on port ${PORT}`);
});
