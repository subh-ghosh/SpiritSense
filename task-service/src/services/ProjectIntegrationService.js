const axios = require('axios');

class ProjectIntegrationService {
    async getProjectMembers(projectId) {
        try {
            const url = `${process.env.PROJECT_SERVICE_URL || 'http://localhost:8082'}/api/internal/projects/${projectId}/members`;
            const response = await axios.get(url, {
                headers: { "X-Internal-Secret": process.env.INTERNAL_SECRET }
            });
            return response.data;
        } catch (e) {
            console.error("Failed to fetch project members", e.message);
            throw new Error("Failed to communicate with Project Service");
        }
    }
}

module.exports = new ProjectIntegrationService();
