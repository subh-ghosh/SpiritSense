const mongoose = require('mongoose');

const projectMemberSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    projectId: { type: String, required: true },
    userId: { type: String, required: true },
    role: { type: String, required: true },
    joinedAt: { type: Number, required: true }
}, {
    collection: 'project_members',
    timestamps: false
});

module.exports = mongoose.models.ProjectMember || mongoose.model('ProjectMember', projectMemberSchema);
