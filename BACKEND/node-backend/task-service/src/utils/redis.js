const Redis = require('ioredis');

const redisClient = new Redis({
  host: process.env.SPRING_DATA_REDIS_HOST || 'localhost',
  port: parseInt(process.env.SPRING_DATA_REDIS_PORT || '6379')
});

redisClient.on('connect', () => {
    console.log('Connected to Redis');
});

redisClient.on('error', (err) => {
    console.error('Redis error', err);
});

module.exports = redisClient;
