require("dotenv").config();
const app = require("./app");
const http = require("http");
const { Server } = require("socket.io");
const { Kafka } = require("kafkajs");

const PORT = process.env.PORT || 3000;

// Create HTTP Server
const server = http.createServer(app);

// Attach Socket.io with strictly proper CORS
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
    }
});

// Kafka Integration - connects to external listener on host
const kafka = new Kafka({
    clientId: 'chat-gateway',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
    retry: { retries: 20, initialRetryTime: 3000 }
});
const consumer = kafka.consumer({ groupId: 'chat-websocket-group' });

async function startKafka() {
    const attempt = async (delay = 5000) => {
        try {
            await consumer.connect();
            await consumer.subscribe({ topic: 'CHAT_MESSAGE_SENT', fromBeginning: false });
            console.log(`🎧 Kafka Consumer connected: CHAT_MESSAGE_SENT`);

            await consumer.run({
                eachMessage: async ({ message }) => {
                    try {
                        const chatMsg = JSON.parse(message.value.toString());
                        console.log(`📥 Kafka Event: Sprint ${chatMsg.channelId} | Content: "${chatMsg.content.substring(0, 20)}..."`);
                        io.to(chatMsg.channelId).emit('receiveMessage', chatMsg);
                    } catch (e) {
                        console.error("Failed to process Kafka message", e);
                    }
                },
            });
        } catch (err) {
            console.warn(`⚠️ Kafka not reachable, retrying in ${delay / 1000}s...`);
            setTimeout(() => attempt(Math.min(delay * 2, 30000)), delay);
        }
    };
    attempt();
}
startKafka();

// Socket.io Event Listeners
io.on('connection', (socket) => {
    console.log(`🔌 Socket connection established: ${socket.id}`);

    socket.on('joinRoom', (roomId) => {
        socket.join(roomId);
        console.log(`👥 User ${socket.id} joined room: ${roomId}`);
    });

    socket.on('disconnect', () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
});

// MQS Migration: Direct HTTP broadcast is now DEPRECATED 
app.use('/internal', (req, res) => {
    res.status(410).json({ error: 'Endpoint deprecated. Real-time delivery migrated to Kafka (MQS).' });
});

server.listen(PORT, () => {
    console.log(`🚀 Gateway & WebSocket Hub running on port ${PORT}`);
    console.log(`🔒 7-Day Session Verification: ACTIVE`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});