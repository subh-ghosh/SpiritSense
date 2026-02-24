const handleGoogleCallback = (req, res) => {
    try {
        const { email, name, photo } = req.query;

        if (!email) {
            return res.status(400).json({ status: 'error', message: 'Missing Google data' });
        }

        // Redirect back to React for pre-filling the registration form [cite: 14]
        const frontendUrl = `${process.env.FRONTEND_URL}/google-prefill?email=${email}&name=${name}&photo=${photo}`;
        res.redirect(frontendUrl);
    } catch (error) {
        console.error('Google Callback Error:', error);
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

const logout = (req, res) => {
    try {
        // Clear the 7-day HttpOnly cookie [cite: 56, 66]
        res.clearCookie('jwt');
        res.json({ status: 'success', message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Logout failed' });
    }
};

module.exports = { handleGoogleCallback, logout };