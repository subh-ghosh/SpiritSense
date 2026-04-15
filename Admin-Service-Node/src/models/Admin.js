const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    adminId: {
        type: String,
        required: true,
        unique: true
    },
    adminUsername: {
        type: String,
        required: true,
        unique: true
    },
    adminPassword: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: 'MODERATOR'
    },
    grantedBy: {
        type: String
    },
    grantedAt: {
        type: Number
    }
}, {
    collection: 'admins',
    timestamps: false
});

module.exports = mongoose.model('Admin', adminSchema);
