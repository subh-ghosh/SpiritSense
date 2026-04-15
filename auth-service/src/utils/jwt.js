const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_sprintsense_replace_in_prod';

class JwtUtil {
    generateSessionToken(email, userId) {
        return jwt.sign(
            { sub: email, userId },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
    }

    extractEmail(token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            return decoded.sub;
        } catch (err) {
            throw new Error('Invalid Token');
        }
    }
}

module.exports = new JwtUtil();
