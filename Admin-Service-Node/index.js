const app = require('./src/app');
const { PORT } = require('./src/config/constants');
const connectDB = require('./src/config/db');
const { connectKafka } = require('./src/config/kafka');
const { initKafkaListeners } = require('./src/services/KafkaService');

const startServer = async () => {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Connect Kafka and start listening
    await connectKafka();
    await initKafkaListeners();

    // 3. Start Express Server
    app.listen(PORT, () => {
        console.log(`🚀 Admin Service (Node.js) running on port ${PORT}`);
    });
};

startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
