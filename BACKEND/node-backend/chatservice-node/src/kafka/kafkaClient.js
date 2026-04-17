const { Kafka } = require('kafkajs');
const dotenv = require('dotenv');

dotenv.config();

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || 'chat-service',
    brokers: [process.env.KAFKA_BOOTSTRAP_SERVERS || 'localhost:9098']
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'chat-service-group' });

let isProducerConnected = false;

async function produce(topic, key, payload) {
    if (!isProducerConnected) {
        await producer.connect();
        isProducerConnected = true;
    }
    await producer.send({
        topic,
        messages: [
            { key, value: JSON.stringify(payload) }
        ],
    });
}

async function startConsumer(topics, callback) {
    await consumer.connect();
    for (const topic of topics) {
        await consumer.subscribe({ topic, fromBeginning: false });
    }

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const payload = JSON.parse(message.value.toString());
                await callback(topic, payload);
            } catch (err) {
                console.error('❌ [Kafka] Error processing Kafka message:', err);
            }
        },
    });
}

module.exports = {
    produce,
    startConsumer
};
