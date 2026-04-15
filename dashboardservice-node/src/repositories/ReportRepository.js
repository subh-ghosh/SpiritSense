const Report = require('../models/Report');

class ReportRepository {
    async findByProjectId(projectId) {
        return await Report.findOne({ projectId });
    }

    async save(reportData) {
        if (reportData._id) {
            return await reportData.save();
        }
        const report = new Report(reportData);
        return await report.save();
    }
}

module.exports = new ReportRepository();
