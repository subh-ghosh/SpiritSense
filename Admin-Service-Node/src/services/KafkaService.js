const redis = require('../config/redis');
const { consumer } = require('../config/kafka');

const initKafkaListeners = async () => {
    await consumer.subscribe({ topics: ['auth.events', 'project.created', 'project.deleted', 'project.member.added'], fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const event = JSON.parse(message.value.toString());
                
                switch (topic) {
                    case 'auth.events': {
                        const { userId, isActive } = event;
                        const redisKey = `user:active:${userId}`;
                        await redis.set(redisKey, String(isActive), 'EX', 7 * 24 * 60 * 60);
                        console.log(`[Kafka] Admin Service synced Auth kill-switch for ${userId}. Active: ${isActive}`);
                        break;
                    }
                    case 'project.created': {
                        const { projectId, name, createdBy } = event;
                        await redis.set(`project:exists:${projectId}`, 'true', 'EX', 7 * 24 * 60 * 60);
                        console.log(`[Kafka] Admin Service recorded new project creation: ${name} (${projectId}) by ${createdBy}`);
                        break;
                    }
                    case 'project.deleted': {
                        const { projectId, deletedBy } = event;
                        await redis.del(`project:exists:${projectId}`);
                        console.log(`[Kafka] Admin Service recorded project deletion: ${projectId} by ${deletedBy}`);
                        break;
                    }
                    case 'project.member.added': {
                        const { projectId, userId, role } = event;
                        console.log(`[Kafka] Admin Service recorded member ${userId} added to project ${projectId} as ${role}`);
                        break;
                    }
                }
            } catch (err) {
                console.error(`[Kafka] Error processing ${topic} event: ${err.message}`);
            }
        },
    });
};

module.exports = { initKafkaListeners };
