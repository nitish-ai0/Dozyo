const router = require('express').Router();
const {
  sendOtp,
  verifyOtp,
  getMe,
  limit,
  logout,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
router.post('/send-otp', limit, sendOtp);
router.post('/verify-otp', limit, verifyOtp);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
module.exports = router;
