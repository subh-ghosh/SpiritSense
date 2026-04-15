const mongoose = require('mongoose');

const sprintSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    projectId: { type: String, required: true },
    status: { type: String, required: true }, // "ACTIVE", "PLANNED", "COMPLETED"
    startTime: { type: Number },
    endTime: { type: Number }
}, {
    collection: 'sprints',
    timestamps: false
});

module.exports = mongoose.models.Sprint || mongoose.model('Sprint', sprintSchema);
