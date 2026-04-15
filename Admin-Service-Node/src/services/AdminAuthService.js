const bcrypt = require('bcryptjs');
const adminRepository = require('../repositories/AdminRepository');

class AdminAuthService {
    async authenticateAdmin(username, rawPassword) {
        console.log('=== DEBUG START ===');
        console.log(`Attempting to authenticate admin with username: ${username}`);

        // Debug database state
        const count = await adminRepository.count();
        console.log(`Total Admins found in database collection: ${count}`);

        if (count > 0) {
            const allAdmins = await adminRepository.findAll();
            console.log(`First admin in DB is: ${allAdmins[0].adminUsername}`);
        }

        const admin = await adminRepository.findByAdminUsername(username);

        if (!admin) {
            console.log('❌ ERROR: findByAdminUsername returned NULL');
            console.log('=== DEBUG END ===');
            throw new Error('ADMIN_AUTH_FAILED: Invalid credentials');
        }

        console.log('✅ SUCCESS: Admin found! Proceeding to password check...');
        console.log('=== DEBUG END ===');

        const isMatch = await bcrypt.compare(rawPassword, admin.adminPassword);
        if (!isMatch) {
            throw new Error('ADMIN_AUTH_FAILED: Invalid credentials');
        }

        return admin;
    }
}

module.exports = new AdminAuthService();
