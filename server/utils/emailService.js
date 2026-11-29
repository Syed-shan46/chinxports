const nodemailer = require("nodemailer");

function createTransporter(port = 587) {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

async function sendEmail(to, subject, html, attachments = []) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("❌ Email error: EMAIL_USER or EMAIL_PASS is missing in environment variables.");
    return false;
  }

  const mailOptions = {
    from: `"ChinaXports" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    attachments,
  };

  // Try port 587 (STARTTLS) first, then fallback to port 465 (SSL)
  for (const port of [587, 465]) {
    try {
      const transporter = createTransporter(port);
      await transporter.sendMail(mailOptions);
      console.log(`✔ Email sent to ${to} (port ${port})`);
      return true;
    } catch (err) {
      console.error(`❌ Email error on port ${port}:`, err.code || "", err.message);
    }
  }

  return false;
}

async function sendOrderEmail(subject, html, attachments = []) {
  return sendEmail(process.env.RECEIVE_ORDER_EMAIL, subject, html, attachments);
}

module.exports = { sendOrderEmail, sendEmail };
