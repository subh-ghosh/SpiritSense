const mongoose = require('mongoose');

const HealthHistorySchema = new mongoose.Schema({
    timestamp: { type: Number, required: true },
    score: { type: Number, required: true }
}, { _id: false });

const ContributionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    percent: { type: Number, required: true }
}, { _id: false });

const ReportSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    projectId: { type: String, required: true, index: true },
    healthScore: { type: Number, default: 100.0 },
    healthStatus: { type: String, default: 'HEALTHY' },
    contribution: [ContributionSchema],
    history: { type: [HealthHistorySchema], default: [] }
}, {
    timestamps: true,
    collection: 'reports'
});

module.exports = mongoose.model('Report', ReportSchema);
