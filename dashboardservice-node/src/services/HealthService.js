const ReportRepository = require('../repositories/ReportRepository');
const { v4: uuidv4 } = require('uuid');
const redisClient = require('../config/redisClient');
const kafkaClient = require('../kafka/kafkaClient');

class HealthService {
    async processTaskEvent(projectId, eventType) {
        console.log(`Processing event ${eventType} for project ${projectId}`);
        
        let report = await ReportRepository.findByProjectId(projectId);
        
        if (!report) {
            console.log(`Creating new report for projectId: ${projectId}`);
            report = {
                id: 'rep_' + uuidv4().replace(/-/g, '').substring(0, 12),
                projectId: projectId,
                healthScore: 100.0,
                healthStatus: 'HEALTHY',
                history: []
            };
        }

        let currentScore = report.healthScore;

        switch (eventType) {
            case 'TASK_CREATED':
                currentScore -= 2.0;
                break;
            case 'TASK_BLOCKED':
                currentScore -= 15.0;
                break;
            case 'TASK_COMPLETED':
                currentScore += 10.0;
                break;
            case 'TASK_STARTED':
                currentScore += 5.0;
                break;
            default:
                console.warn(`Unknown event type: ${eventType}`);
        }

        if (currentScore > 100) currentScore = 100;
        if (currentScore < 0) currentScore = 0;
        
        report.healthScore = currentScore;

        if (currentScore >= 80) {
            report.healthStatus = 'HEALTHY';
        } else if (currentScore >= 50) {
            report.healthStatus = 'WARNING';
        } else if (currentScore >= 30) {
            report.healthStatus = 'RISK';
        } else {
            report.healthStatus = 'CRITICAL';
        }

        // Add history
        report.history.push({
            timestamp: Date.now(),
            score: currentScore
        });

        // Save to DB
        await ReportRepository.save(report);
        console.log(`Updated health report for project ${projectId}: Score ${currentScore}, Status ${report.healthStatus}`);

        // Cache in redis
        await redisClient.set(`project:health:${projectId}`, String(currentScore));

        // Publish to Dashboard updates topic
        const event = {
            projectId: projectId,
            healthScore: currentScore,
            healthStatus: report.healthStatus,
            history: report.history,
            timestamp: Date.now()
        };
        
        await kafkaClient.produce('dashboard.updates', projectId, event);
    }

    async getReport(projectId) {
        return await ReportRepository.findByProjectId(projectId);
    }
}

module.exports = new HealthService();
