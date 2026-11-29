const nodemailer = require("nodemailer");
const axios = require("axios");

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

async function sendViaBrevo(to, subject, html) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return false;

  try {
    await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          name: "ChinaXports",
          email: process.env.EMAIL_USER || "chinaxports012@gmail.com",
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      },
      {
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );
    console.log(`✔ Email sent via Brevo HTTPS API to ${to}`);
    return true;
  } catch (err) {
    console.error("❌ Brevo API error:", err.response?.data || err.message);
    return false;
  }
}

async function sendViaResend(to, subject, html) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  try {
    await axios.post(
      "https://api.resend.com/emails",
      {
        from: process.env.RESEND_FROM || "ChinaXports <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );
    console.log(`✔ Email sent via Resend HTTPS API to ${to}`);
    return true;
  } catch (err) {
    console.error("❌ Resend API error:", err.response?.data || err.message);
    return false;
  }
}

async function sendEmail(to, subject, html, attachments = [], text = "") {
  // 1. Prefer HTTPS APIs in production (Render blocks outbound SMTP ports on free instances)
  if (process.env.BREVO_API_KEY && attachments.length === 0) {
    if (await sendViaBrevo(to, subject, html)) return true;
  }
  if (process.env.RESEND_API_KEY && attachments.length === 0) {
    if (await sendViaResend(to, subject, html)) return true;
  }

  // 2. Fallback to Gmail SMTP (works locally & on paid instances with open SMTP)
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("❌ Email error: EMAIL_USER or EMAIL_PASS is missing in environment variables.");
    return false;
  }

  const mailOptions = {
    from: `"ChinaXports" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_USER,
    to,
    subject,
    text: text || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    html,
    attachments,
  };

  for (const port of [587, 465]) {
    try {
      const transporter = createTransporter(port);
      await transporter.sendMail(mailOptions);
      console.log(`✔ Email sent via SMTP to ${to} (port ${port})`);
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
