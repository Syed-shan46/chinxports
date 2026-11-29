const express = require("express");
const router = express.Router();
const {
  sendOtp,
  verifyOtp,
  googleLogin,
  getGoogleConfig,
  getMe,
  updateProfile,
  getMyOrders,
} = require("../controllers/authController");

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/google", googleLogin);
router.get("/google-config", getGoogleConfig);
router.get("/me", getMe);
router.put("/profile", updateProfile);
router.get("/orders", getMyOrders);

module.exports = router;
