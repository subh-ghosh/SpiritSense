const { Kafka } = require('kafkajs');

const kafka = new Kafka({
    clientId: 'auth-service',
    brokers: [process.env.SPRING_KAFKA_BOOTSTRAP_SERVERS || 'localhost:9092']
});

const producer = kafka.producer();

const connectProducer = async () => {
    try {
        await producer.connect();
        console.log('Kafka Producer connected');
    } catch (err) {
        console.error('Kafka Producer connection error:', err);
    }
};

const publishUserStatus = async (userId, isActive, status) => {
    try {
        const payload = {
            userId,
            isActive,
            status,
            timestamp: Date.now()
        };
        await producer.send({
            topic: 'user.status',
            messages: [
                { key: userId, value: JSON.stringify(payload) }
            ]
        });
        console.log(`Published user.status for user ${userId}`);
    } catch (err) {
        console.error('Failed to publish Kafka message', err);
    }
};

module.exports = {
    connectProducer,
    publishUserStatus,
    producer
};
