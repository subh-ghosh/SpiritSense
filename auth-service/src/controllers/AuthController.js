const authService = require('../services/AuthService');
const jwtUtil = require('../utils/jwt');

exports.register = async (req, res) => {
    try {
        const user = await authService.registerUser(req.body);
        return res.status(200).json({
            status: "success",
            userId: user.userId
        });
    } catch (e) {
        return res.status(400).json({
            status: "error",
            message: e.message
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await authService.login(email, password);
        
        const token = jwtUtil.generateSessionToken(user.email, user.userId);
        
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: false, // Update to true for HTTPS
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
        });

        return res.status(200).json({
            status: "success",
            userId: user.userId
        });
    } catch (e) {
        return res.status(401).json({
            status: "error",
            message: e.message
        });
    }
};

exports.getCurrentUser = async (req, res) => {
    try {
        let jwtToken = null;
        if (req.cookies && req.cookies.jwt) {
            jwtToken = req.cookies.jwt;
        }

        if (!jwtToken) {
            return res.status(401).send("No session");
        }

        const email = jwtUtil.extractEmail(jwtToken);
        const user = await authService.findByEmail(email);

        if (!user) {
            return res.status(401).send("User not found");
        }
        
        return res.status(200).json(user);
    } catch (e) {
        return res.status(401).send("Invalid Token");
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        await authService.initiateForgotPassword(req.body.email);
        return res.status(200).json({
            status: "success",
            message: "OTP sent to your email"
        });
    } catch (e) {
        return res.status(400).json({
            status: "error",
            message: e.message
        });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        await authService.verifyOtp(req.body.email, req.body.otp);
        return res.status(200).json({
            status: "success",
            message: "OTP verified successfully"
        });
    } catch (e) {
        return res.status(401).json({
            status: "error",
            message: e.message
        });
    }
};

exports.updatePassword = async (req, res) => {
    try {
        await authService.updatePassword(req.body.email, req.body.password);
        return res.status(200).json({
            status: "success",
            message: "Password updated successfully"
        });
    } catch (e) {
        return res.status(403).json({
            status: "error",
            message: e.message
        });
    }
};
