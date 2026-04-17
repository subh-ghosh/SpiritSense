const MessageRepository = require('../repositories/MessageRepository');
const redisClient = require('../config/redisClient');

const CACHE_KEY_PREFIX = 'chat:history:';
const MAX_HISTORY_SIZE = 50;

async function processMessage(topic, message) {
    if (topic === 'CHAT_MESSAGE_SENT') {
        try {
            console.log(`📥 [Worker] Background persistence started for: ${message.id}`);

            // 1. Persist to MongoDB
            await MessageRepository.save({
                _id: message.id,
                ...message
            });

            // 2. Update Redis Cache (Recent History)
            const cacheKey = CACHE_KEY_PREFIX + message.channelId;
            
            // Push to the end of the list (history is sorted ASC)
            await redisClient.rpush(cacheKey, JSON.stringify(message));

            // Keep only the last 50 messages
            await redisClient.ltrim(cacheKey, -MAX_HISTORY_SIZE, -1);

            // Set 24h expiration
            await redisClient.expire(cacheKey, 24 * 60 * 60);

            console.log(`✅ [Worker] Message saved to MongoDB & Redis: ${message.id}`);
        } catch (err) {
            console.error(`❌ [Worker] Failed to process message ${message.id}:`, err);
        }
    }
}

module.exports = {
    processMessage
};
