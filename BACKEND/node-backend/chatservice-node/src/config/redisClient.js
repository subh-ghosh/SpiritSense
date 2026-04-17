const Redis = require('ioredis');
const dotenv = require('dotenv');

dotenv.config();

const redisClient = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
});

redisClient.on('connect', () => {
    console.log('⚡ [Redis] Connected to Redis');
});

redisClient.on('error', (err) => {
    console.error('❌ [Redis] Redis error:', err);
});

module.exports = redisClient;
