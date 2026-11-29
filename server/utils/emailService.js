const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendEmail(to, subject, html, attachments = []) {
    try {
        await transporter.sendMail({
            from: `"ChinaXports" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
            attachments
        });

        console.log(`✔ Email sent to ${to}`);
        return true;
    } catch (err) {
        console.log("❌ Email error:", err);
        return false;
    }
}

async function sendOrderEmail(subject, html, attachments = []) {
    return sendEmail(process.env.RECEIVE_ORDER_EMAIL, subject, html, attachments);
}

module.exports = { sendOrderEmail, sendEmail };
