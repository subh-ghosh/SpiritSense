const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require('../models/User');
const redisClient = require('../utils/redis');
const kafkaUtils = require('../utils/kafka');
const { sendEmail } = require('./EmailService');

class AuthService {
    async initiateForgotPassword(email) {
        console.log(`Initiating forgot password flow for email: [${email}]`);
        
        const user = await User.findOne({ email });
        if (!user) {
            console.warn(`Forgot password failed: No account associated with email [${email}]`);
            throw new Error("USER_NOT_FOUND: No account associated with this email");
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // 5 minutes expiry
        await redisClient.setex(`OTP_${email}`, 300, otp);
        console.debug(`Stored OTP in Redis for email [${email}] with 5-minute TTL`);
        
        const subject = "Your SprintSense Verification Code";
        const body = `<h3>Password Recovery</h3><p>Your verification code is: <b>${otp}</b></p><p>This code will expire in 5 minutes.</p>`;
        
        await sendEmail(email, subject, body);
        console.log(`Successfully sent forgot password OTP email to [${email}]`);
    }

    async verifyOtp(email, otp) {
        console.log(`Attempting OTP verification for email: [${email}]`);
        
        const storedOtp = await redisClient.get(`OTP_${email}`);
        
        if (!storedOtp) {
            console.warn(`OTP verification failed: OTP expired or not found for email [${email}]`);
            throw new Error("OTP_EXPIRED: Please request a new code");
        }
        
        if (storedOtp !== otp) {
            console.warn(`OTP verification failed: Incorrect OTP entered for email [${email}]`);
            throw new Error("INVALID_OTP: The code entered is incorrect");
        }

        // Mark verified in Redis with 10 mins expiry
        await redisClient.setex(`VERIFIED_${email}`, 600, "true");
        await redisClient.del(`OTP_${email}`);
        
        console.log(`Successfully verified OTP for email [${email}]. Verification flag set in Redis for 10 minutes.`);
        return true;
    }

    async updatePassword(email, newPassword) {
        console.log(`Attempting password update for email: [${email}]`);
        
        const isVerified = await redisClient.get(`VERIFIED_${email}`);
        
        if (isVerified !== "true") {
            console.warn(`Password update blocked: Email [${email}] is not verified`);
            throw new Error("UNAUTHORIZED: Email verification required before password update");
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.error(`Password update failed: Verified email [${email}] no longer exists in database`);
            throw new Error("USER_NOT_FOUND: Account no longer exists");
        }

        user.passwordHash = await bcrypt.hash(newPassword, 10);
        await user.save();
        
        await redisClient.del(`VERIFIED_${email}`);
        console.log(`Successfully updated password for user [${user.userId}] and cleared Redis verification flag`);
    }

    async registerUser(userData) {
        const { email, username, password, profilePhotoUrl, provider } = userData;
        console.log(`Attempting to register new user with email: [${email}]`);
        
        try {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                console.warn(`Registration blocked: Email [${email}] is already registered`);
                throw new Error("ACCOUNT_EXISTS: Email is already registered");
            }

            const userId = "usr_" + crypto.randomUUID().replace(/-/g, "").substring(0, 12);
            const passwordHash = await bcrypt.hash(password, 10);

            const user = new User({
                userId,
                email,
                username,
                passwordHash,
                profilePhotoUrl,
                signupProvider: provider,
                isActive: true,
                createdAt: Date.now(),
                lastLoginAt: Date.now()
            });

            const savedUser = await user.save();
            console.log(`Successfully registered and saved new user with ID: [${savedUser.userId}]`);

            // Broadcast
            await kafkaUtils.publishUserStatus(savedUser.userId, true, "REGISTERED");
            console.debug(`Published 'REGISTERED' event for user [${savedUser.userId}]`);

            return savedUser;
        } catch (e) {
            console.error(`Registration failed for email [${email}]. Error: ${e.message}`, e);
            throw new Error(`REGISTRATION_FAILED: ${e.message}`);
        }
    }

    async login(email, password) {
        console.log(`Login attempt for email: [${email}]`);
        
        const user = await User.findOne({ email });
        if (!user) {
            console.warn(`Login failed: User not found for email [${email}]`);
            throw new Error("AUTH_FAILED: User not found");
        }
        
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            console.warn(`Login failed: Invalid password provided for user [${user.userId}]`);
            throw new Error("AUTH_FAILED: Invalid credentials");
        }

        user.lastLoginAt = Date.now();
        const savedUser = await user.save();
        
        console.log(`Successful login for user [${savedUser.userId}]`);
        return savedUser;
    }
    
    async findByEmail(email) {
        console.debug(`Fetching user by email: [${email}]`);
        return await User.findOne({ email });
    }
}

module.exports = new AuthService();
