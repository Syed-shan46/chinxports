const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const User = require("../models/userModel");
const Otp = require("../models/otpModel");
const Order = require("../models/orderModel");
const { sendEmail } = require("../utils/emailService");

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function verifyPasswordHash(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

function signUserToken(user) {
  return jwt.sign(
    { userId: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    businessName: user.businessName || "",
    address: user.address || "",
    avatar: user.avatar,
    authProvider: user.authProvider,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
}

function getUserIdFromReq(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded.userId;
}

/**
 * POST /api/auth/send-otp
 * Generates a 6-digit OTP and emails it to the user.
 */
exports.sendOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = hashOtp(otp);

    await Otp.deleteMany({ email });
    await Otp.create({
      email,
      otpHash,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
    });

    const html = `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; border: 1px solid #eee; border-radius: 12px;">
        <p style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #C6A769; font-weight: bold; margin: 0 0 8px;">CHINAXPORTS</p>
        <h2 style="margin: 0 0 12px; color: #111;">Your Sign-In Verification Code</h2>
        <p style="color: #555; font-size: 14px; line-height: 1.6;">Use the one-time password below to sign in or create your ChinaXports account. This code expires in <strong>10 minutes</strong>.</p>
        <div style="margin: 24px 0; padding: 18px; background: #faf8f5; border: 1px solid #e8dfd0; border-radius: 8px; text-align: center;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111; font-family: monospace;">${otp}</span>
        </div>
        <p style="color: #888; font-size: 12px;">If you did not request this code, you can safely ignore this email.</p>
      </div>
    `;

    const text = `Your ChinaXports sign-in verification code is: ${otp}. It expires in 10 minutes.`;
    const sent = await sendEmail(email, "Your ChinaXports Login OTP", html, [], text);
    if (!sent) {
      return res.status(500).json({ error: "Failed to send OTP email. Please try again." });
    }

    const existingUser = await User.findOne({ email }).select("_id").lean();
    return res.json({
      success: true,
      message: "OTP sent to your email",
      isNewUser: !existingUser,
    });
  } catch (err) {
    console.error("sendOtp error:", err);
    return res.status(500).json({ error: "Failed to send OTP" });
  }
};

/**
 * POST /api/auth/verify-otp
 * Verifies the 6-digit OTP, creates an account if needed, and returns a JWT.
 */
exports.verifyOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();
    const name = String(req.body?.name || "").trim();

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const record = await Otp.findOne({ email }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ error: "OTP not found or expired. Please request a new one." });
    }

    if (record.expiresAt < new Date()) {
      await Otp.deleteMany({ email });
      return res.status(400).json({ error: "OTP has expired. Please request a new one." });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteMany({ email });
      return res.status(429).json({ error: "Too many failed attempts. Please request a new OTP." });
    }

    const expectedBuf = Buffer.from(record.otpHash, "utf8");
    const actualBuf = Buffer.from(hashOtp(otp), "utf8");
    const isMatch =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ error: "Invalid OTP. Please check and try again." });
    }

    await Otp.deleteMany({ email });

    let user = await User.findOne({ email });
    const isNewUser = !user;

    if (!user) {
      user = await User.create({
        email,
        name: name || email.split("@")[0],
        authProvider: "email",
        isVerified: true,
        lastLoginAt: new Date(),
      });
    } else {
      if (name && !user.name) user.name = name;
      user.isVerified = true;
      user.lastLoginAt = new Date();
      await user.save();
    }

    const token = signUserToken(user);
    return res.json({
      success: true,
      token,
      user: formatUser(user),
      isNewUser,
    });
  } catch (err) {
    console.error("verifyOtp error:", err);
    return res.status(500).json({ error: "OTP verification failed" });
  }
};

/**
 * GET /api/auth/google-config
 * Exposes the public Google OAuth Client ID if configured.
 */
exports.getGoogleConfig = (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const isConfigured =
    Boolean(clientId) && clientId !== "your_google_client_id";
  return res.json({ clientId: isConfigured ? clientId : null });
};

/**
 * POST /api/auth/google
 * Verifies a Google ID token and signs in / creates the user.
 */
exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: "Google credential token is required" });
    }

    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    if (!configuredClientId || configuredClientId === "your_google_client_id") {
      return res.status(500).json({ error: "GOOGLE_CLIENT_ID is not configured in .env" });
    }

    const { data } = await axios.get("https://oauth2.googleapis.com/tokeninfo", {
      params: { id_token: credential },
    });

    if (data.aud !== configuredClientId) {
      return res.status(401).json({ error: "Google token audience mismatch" });
    }

    if (data.email_verified !== "true" && data.email_verified !== true) {
      return res.status(401).json({ error: "Google email is not verified" });
    }

    const email = String(data.email || "").trim().toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        email,
        name: data.name || email.split("@")[0],
        avatar: data.picture || "",
        googleId: data.sub,
        authProvider: "google",
        isVerified: true,
        lastLoginAt: new Date(),
      });
    } else {
      if (!user.googleId) user.googleId = data.sub;
      if (!user.avatar && data.picture) user.avatar = data.picture;
      if (!user.name && data.name) user.name = data.name;
      user.isVerified = true;
      user.lastLoginAt = new Date();
      await user.save();
    }

    const token = signUserToken(user);
    return res.json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error("googleLogin error:", err?.response?.data || err.message);
    return res.status(401).json({ error: "Google authentication failed" });
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user from Bearer JWT.
 */
exports.getMe = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    return res.json({ success: true, user: formatUser(user) });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }
};

/**
 * PUT /api/auth/profile
 * Updates the authenticated user's profile details.
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { name, phone, businessName, address } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (name !== undefined) user.name = String(name).trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (businessName !== undefined) user.businessName = String(businessName).trim();
    if (address !== undefined) user.address = String(address).trim();

    await user.save();
    return res.json({ success: true, user: formatUser(user) });
  } catch (err) {
    console.error("updateProfile error:", err);
    return res.status(500).json({ error: "Failed to update profile" });
  }
};

/**
 * GET /api/auth/orders
 * Returns the authenticated user's order history.
 */
exports.getMyOrders = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await User.findById(userId).select("email").lean();
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const orders = await Order.find({
      $or: [{ user: userId }, { email: user.email }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, orders });
  } catch (err) {
    console.error("getMyOrders error:", err);
    return res.status(500).json({ error: "Failed to load orders" });
  }
};

/**
 * POST /api/auth/password-login
 * Signs in a user with email & password (used for Razorpay reviewer/test account).
 */
exports.passwordLogin = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !verifyPasswordHash(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signUserToken(user);
    return res.json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error("passwordLogin error:", err);
    return res.status(500).json({ error: "Sign-in failed" });
  }
};
