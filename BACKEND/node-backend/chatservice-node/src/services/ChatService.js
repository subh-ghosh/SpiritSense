const MessageRepository = require('../repositories/MessageRepository');
const redisClient = require('../config/redisClient');
const kafkaClient = require('../kafka/kafkaClient');
const { v4: uuidv4 } = require('uuid');

const CACHE_KEY_PREFIX = 'chat:history:';

class ChatService {
    async getMessages(channelId) {
        const cacheKey = CACHE_KEY_PREFIX + channelId;

        // 1. Try to fetch from Redis Cache
        try {
            const cachedMessages = await redisClient.lrange(cacheKey, 0, -1);
            if (cachedMessages && cachedMessages.length > 0) {
                console.log(`⚡ [API] Cache Hit: Returning ${cachedMessages.length} messages from Redis for ${channelId}`);
                return cachedMessages.map(msg => JSON.parse(msg));
            }
        } catch (err) {
            console.error(`⚠️ [API] Redis error, falling back to MongoDB:`, err);
        }

        // 2. Cache Miss: Fetch from MongoDB
        console.log(`💾 [API] Cache Miss: Fetching from MongoDB for ${channelId}`);
        const messages = await MessageRepository.findByChannelId(channelId);

        // 3. Populate Redis asynchronously
        if (messages.length > 0) {
            const recentMessages = messages.length > 50 
                ? messages.slice(-50) 
                : messages;

            // Run in background
            this._populateCache(cacheKey, recentMessages).catch(err => {
                console.error(`⚠️ [API] Failed to populate Redis:`, err);
            });
        }

        return messages;
    }

    async sendMessage(channelId, messageData) {
        const message = {
            id: messageData.id || `msg_${uuidv4().replace(/-/g, '')}`,
            channelId: channelId,
            senderId: messageData.senderId,
            senderName: messageData.senderName,
            content: messageData.content,
            createdAt: messageData.createdAt || Date.now()
        };

        // Publish to Kafka (Worker handles persistence)
        try {
            await kafkaClient.produce('CHAT_MESSAGE_SENT', message.id, message);
            console.log(`🚀 [API] Message published to Kafka: ${message.id}`);
        } catch (err) {
            console.error(`❌ [API] Kafka publish failed:`, err);
            throw new Error('Real-time system unavailable');
        }

        return message;
    }

    async _populateCache(cacheKey, messages) {
        await redisClient.del(cacheKey);
        if (messages.length > 0) {
            const pipeline = redisClient.pipeline();
            messages.forEach(msg => {
                pipeline.rpush(cacheKey, JSON.stringify(msg));
            });
            pipeline.expire(cacheKey, 24 * 60 * 60);
            await pipeline.exec();
        }
    }
}

module.exports = new ChatService();
