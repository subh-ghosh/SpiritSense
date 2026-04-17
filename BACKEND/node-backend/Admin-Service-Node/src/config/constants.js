require('dotenv').config();

module.exports = {
    PORT: process.env.PORT || 8085,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/project_management',
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: process.env.REDIS_PORT || 6379,
    KAFKA_BOOTSTRAP_SERVERS: process.env.KAFKA_BOOTSTRAP_SERVERS || 'localhost:9098',
    INTERNAL_SECRET: process.env.INTERNAL_SECRET || 'replace-me',
    SERVICE_URLS: {
        AUTH: process.env.AUTH_SERVICE_URL || 'http://localhost:8080',
        PROJECT: process.env.PROJECT_SERVICE_URL || 'http://localhost:8082',
        TASK: process.env.TASK_SERVICE_URL || 'http://localhost:8087'
    },
    REDIS_TTL: 300 // 5 minutes (matches spring.cache.redis.time-to-live=300000)
};


