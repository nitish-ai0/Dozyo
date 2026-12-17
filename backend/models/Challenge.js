const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    _id: String,
    digest: String,
    tries: Number,
    ready: Boolean,
    retryAt: Date,
    expiresAt: Date,
  },
  { versionKey: false },
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'otp_expiry' });
module.exports = mongoose.model('Challenge', schema);
