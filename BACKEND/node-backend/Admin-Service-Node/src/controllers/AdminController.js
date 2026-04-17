const adminAuthService = require('../services/AdminAuthService');

class AdminController {
    async loginAdmin(req, res) {
        try {
            const { username, password } = req.body;
            
            // Call the authenticate method from the service
            const admin = await adminAuthService.authenticateAdmin(username, password);

            // Create a safe response object
            const response = {
                success: true,
                message: 'Login successful',
                admin: {
                    adminId: admin.adminId,
                    adminUsername: admin.adminUsername,
                    role: admin.role
                }
            };

            return res.status(200).json(response);

        } catch (err) {
            console.error(`Login error: ${err.message}`);
            return res.status(401).json({
                success: false,
                message: err.message
            });
        }
    }
}

module.exports = new AdminController();
