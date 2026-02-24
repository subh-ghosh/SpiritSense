const jwt = require('jsonwebtoken');

const verifySession = (req, res, next) => {
    try {
        const token = req.cookies.jwt; // Access the HttpOnly cookie [cite: 14, 56]

        if (!token) {
            return res.status(401).json({ status: 'error', message: 'Authentication required' });
        }

        // Verify signature locally using SHA-256 secret 
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Contains userId (usr_xxx)
        next();
    } catch (error) {
        console.error('JWT Verification Error:', error.message);
        res.status(401).json({ status: 'error', message: 'Invalid or expired session' });
    }
};

module.exports = verifySession;