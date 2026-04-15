const Message = require('../models/Message');

class MessageRepository {
    async findByChannelId(channelId) {
        return await Message.find({ channelId }).sort({ createdAt: 1 });
    }

    async save(messageData) {
        const message = new Message(messageData);
        return await message.save();
    }
}

module.exports = new MessageRepository();
