const express = require('express');
const router = express.Router();
const { verifyOtp, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/verify-otp', verifyOtp);
router.get('/me', protect, getMe);

module.exports = router;
