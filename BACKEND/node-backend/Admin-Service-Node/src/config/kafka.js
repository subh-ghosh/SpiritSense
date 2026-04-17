const { Kafka } = require('kafkajs');
const { KAFKA_BOOTSTRAP_SERVERS } = require('./constants');

const kafka = new Kafka({
    clientId: 'admin-service-node',
    brokers: [KAFKA_BOOTSTRAP_SERVERS]
});

const consumer = kafka.consumer({ groupId: 'admin-service-group' });

const connectKafka = async () => {
    try {
        await consumer.connect();
        console.log('✅ Kafka consumer connected');
    } catch (err) {
        console.error('❌ Kafka error:', err.message);
    }
};

module.exports = { kafka, consumer, connectKafka };
