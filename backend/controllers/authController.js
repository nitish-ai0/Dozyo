const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_dozyo_2026', {
    expiresIn: '30d',
  });
};

// @desc    Register new user or login existing user via OTP simulation
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
  const { phone, otp, role } = req.body;

  // In a real app, verify OTP here. We'll simulate success for any 6-digit OTP
  if (!otp || otp.length !== 6) {
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  try {
    let user = await User.findOne({ phone });

    if (!user) {
      // Create new user if they don't exist
      user = await User.create({
        phone,
        role: role || 'customer',
      });
    }

    res.status(200).json({
      _id: user._id,
      phone: user.phone,
      role: user.role,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  verifyOtp,
  getMe,
};
