const HealthService = require('../services/HealthService');

class DashboardController {
    async getHealth(req, res) {
        try {
            const { projectId } = req.params;
            const report = await HealthService.getReport(projectId);
            
            if (!report) {
                return res.status(404).json({ message: 'Report not found' });
            }
            
            return res.status(200).json(report);
        } catch (error) {
            console.error('Error fetching health report:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    }
}

module.exports = new DashboardController();
