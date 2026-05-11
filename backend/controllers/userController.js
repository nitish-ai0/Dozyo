const User = require('../models/User');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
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

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.city = req.body.city || user.city;
      user.profilePicture = req.body.profilePicture || user.profilePicture;
      
      // Professional specific fields
      if (user.role === 'professional') {
        user.profession = req.body.profession || user.profession;
        user.experience = req.body.experience || user.experience;
      }

      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        phone: updatedUser.phone,
        role: updatedUser.role,
        name: updatedUser.name,
        email: updatedUser.email,
        city: updatedUser.city,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all professionals (for customers to browse)
// @route   GET /api/users/professionals
// @access  Public
const getProfessionals = async (req, res) => {
  try {
    const filters = { role: 'professional' };
    if (req.query.city) filters.city = req.query.city;
    if (req.query.profession) filters.profession = req.query.profession;

    const professionals = await User.find(filters).select('-password');
    res.json(professionals);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getProfessionals
};
