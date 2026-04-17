const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },
    channelId: {
        type: String,
        required: true,
        index: true
    },
    senderId: {
        type: String,
        required: true
    },
    senderName: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    createdAt: {
        type: Number,
        default: () => Date.now()
    }
}, {
    timestamps: false, // We use manually managed createdAt (Long in Java)
    versionKey: false
});

module.exports = mongoose.model('Message', MessageSchema, 'messages');
