const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    projectId: { type: String, required: true },
    sprintId: { type: String },
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, required: true }, // PLANNED, ACTIVE, WAITING, DONE
    priority: { type: String }, // LOW, MEDIUM, HIGH
    ownerId: { type: String },
    startTime: { type: Number },
    endTime: { type: Number },
    updatedAt: { type: Number }
}, {
    collection: 'tasks',
    timestamps: false
});

module.exports = mongoose.models.Task || mongoose.model('Task', taskSchema);
