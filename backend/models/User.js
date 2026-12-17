const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['customer', 'professional', 'admin'],
    default: 'customer',
  },
  name: {
    type: String,
    default: '',
  },
  email: {
    type: String,
    default: '',
  },
  city: {
    type: String,
    default: '',
  },
  profilePicture: {
    type: String,
    default: '',
  },
  active: { type: Boolean, default: true },
  sessionVersion: { type: Number, default: 0, select: false },
  assignmentVersion: { type: Number, select: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  verified: { type: Boolean, default: false },
  available: { type: Boolean, default: false },
  // For professionals
  profession: {
    type: String,
    default: '',
  },
  experience: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.index(
  { role: 1, verified: 1, available: 1, city: 1, profession: 1 },
  { name: 'directory' },
);
module.exports = mongoose.model('User', userSchema);
