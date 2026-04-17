const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SPRING_MAIL_HOST,
    port: parseInt(process.env.SPRING_MAIL_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SPRING_MAIL_USERNAME,
        pass: process.env.SPRING_MAIL_PASSWORD
    }
});

const sendEmail = async (to, subject, htmlBody) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.SPRING_MAIL_USERNAME,
            to: to,
            subject: subject,
            html: htmlBody
        });
        console.log('[Email] Sent member invitation to', to);
    } catch (error) {
        console.error('[Email] Failed to send invitation to', to, error.message);
    }
};

module.exports = { sendEmail };
