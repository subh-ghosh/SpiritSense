const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    createdBy: { type: String, required: true },
    createdAt: { type: Number, required: true },
    isArchived: { type: Boolean, default: false }
}, {
    collection: 'projects',
    timestamps: false
});

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema);
