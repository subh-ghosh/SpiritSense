const { Kafka } = require('kafkajs');

const kafka = new Kafka({
    clientId: 'project-service',
    brokers: [(process.env.SPRING_KAFKA_BOOTSTRAP_SERVERS || 'localhost:9092')]
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: 'project-service-group' });

const connectProducer = async () => {
    try {
        await producer.connect();
        console.log('Kafka Producer connected');
    } catch (err) {
        console.error('Kafka Producer connection error:', err);
    }
};

const connectConsumer = async (topics, messageHandler) => {
    try {
        await consumer.connect();
        for (const topic of topics) {
            await consumer.subscribe({ topic, fromBeginning: false });
        }
        console.log(`Kafka Consumer connected and subscribed to: ${topics.join(',')}`);
        
        await consumer.run({
            eachMessage: messageHandler
        });
    } catch (err) {
        console.error('Kafka Consumer connection error:', err);
    }
};

const publishEvent = async (topic, key, payload) => {
    try {
        await producer.send({
            topic,
            messages: [
                { key, value: typeof payload === 'string' ? payload : JSON.stringify(payload) }
            ]
        });
        console.log(`Published ${topic} for key ${key}`);
    } catch (err) {
        console.error('Failed to publish Kafka message', err);
    }
};

const PROJECT_CREATED_TOPIC = "project.created";
const MEMBER_ADDED_TOPIC = "project.member.added";

module.exports = {
    connectProducer,
    connectConsumer,
    publishEvent,
    PROJECT_CREATED_TOPIC,
    MEMBER_ADDED_TOPIC
};
