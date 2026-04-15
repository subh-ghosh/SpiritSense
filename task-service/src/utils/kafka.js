const { Kafka } = require('kafkajs');

const kafka = new Kafka({
    clientId: 'task-service',
    brokers: [(process.env.SPRING_KAFKA_BOOTSTRAP_SERVERS || 'localhost:9098')]
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: 'task-service-group' });

const connectProducer = async () => {
    try {
        await producer.connect();
        console.log('Kafka Producer connected');
    } catch (err) {
        console.error('Kafka Producer connection error:', err);
    }
};

const publishEvent = async (topic, payload) => {
    try {
        await producer.send({
            topic,
            messages: [
                { key: payload.id.toString(), value: JSON.stringify(payload) }
            ]
        });
        console.log(`Published ${topic} for task ${payload.id}`);
    } catch (err) {
        console.error('Failed to publish Kafka message (non-blocking)', err.message);
    }
};

module.exports = {
    connectProducer,
    publishEvent,
    consumer
};
