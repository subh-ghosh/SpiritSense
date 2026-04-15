const Admin = require('../models/Admin');

class AdminRepository {
    async findByAdminUsername(username) {
        return await Admin.findOne({ adminUsername: username });
    }

    async count() {
        return await Admin.countDocuments();
    }

    async findAll() {
        return await Admin.find();
    }
}

module.exports = new AdminRepository();
