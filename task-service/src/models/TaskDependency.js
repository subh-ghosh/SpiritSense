const mongoose = require('mongoose');

const taskDependencySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    taskId: { type: String, required: true },
    dependsOnTaskId: { type: String, required: true }
}, {
    collection: 'task_dependencies',
    timestamps: false
});

module.exports = mongoose.models.TaskDependency || mongoose.model('TaskDependency', taskDependencySchema);
