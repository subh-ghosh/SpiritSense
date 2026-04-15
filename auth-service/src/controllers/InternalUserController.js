const User = require('../models/User');

const isAuthorized = (req) => {
    return process.env.INTERNAL_SECRET === req.header('X-Internal-Secret');
};

exports.getAllUsers = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const users = await User.find();
        return res.status(200).json(users);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.getUserById = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const user = await User.findOne({ userId: req.params.userId });
        if (!user) return res.status(404).send();
        return res.status(200).json(user);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.updateUser = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const existingUser = await User.findOne({ userId: req.params.userId });
        if (!existingUser) return res.status(404).send();

        const updatedUserData = req.body;
        if (updatedUserData.username !== undefined) existingUser.username = updatedUserData.username;
        if (updatedUserData.email !== undefined) existingUser.email = updatedUserData.email;
        if (updatedUserData.profilePhotoUrl !== undefined) existingUser.profilePhotoUrl = updatedUserData.profilePhotoUrl;

        const savedUser = await existingUser.save();
        return res.status(200).json(savedUser);
    } catch (e) {
        return res.status(500).send();
    }
};

exports.deleteUser = async (req, res) => {
    if (!isAuthorized(req)) return res.status(403).send();
    try {
        const existingUser = await User.findOne({ userId: req.params.userId });
        if (!existingUser) return res.status(404).send();

        await User.deleteOne({ userId: req.params.userId });
        return res.status(204).send();
    } catch (e) {
        return res.status(500).send();
    }
};
