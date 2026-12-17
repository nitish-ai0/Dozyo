const User = require('../models/User');
const { fields } = require('../middleware/authMiddleware');
const { check, text, page, id } = require('../lib/http');
const { city } = require('../lib/catalog');
const getUserProfile = (req, res) => res.json(req.user);
async function updateUserProfile(req, res) {
  const update = {};
  const pro = req.user.role === 'professional';
  for (const [key, value] of Object.entries(req.body)) {
    if (key === 'name') update.name = text(value, 80, 2);
    else if (key === 'city') update.city = city(value);
    else if (key === 'email') {
      update.email = text(value, 254).toLowerCase();
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(update.email), 'Invalid email');
    } else if (key === 'profilePicture') {
      update.profilePicture = text(value, 2048, 0);
      check(
        !value || (URL.canParse(value) && new URL(value).protocol === 'https:'),
        'Invalid picture URL',
      );
    } else if (pro && key === 'profession') update.profession = text(value);
    else if (pro && key === 'experience') {
      check(Number.isInteger(value) && value >= 0 && value <= 100);
      update.experience = value;
    } else if (pro && key === 'available') {
      check(typeof value === 'boolean');
      update.available = value;
    } else check(false, 'Unsupported profile field');
  }
  check(Object.keys(update).length);
  if (pro && update.profession && update.profession !== req.user.profession)
    update.verified = false;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: update },
    { returnDocument: 'after', runValidators: true },
  ).select(fields);
  check(user, 'User not found', 404, 'NOT_FOUND');
  res.json(user);
}
async function getProfessionals(req, res) {
  const filters = {
    role: 'professional',
    active: { $ne: false },
    verified: true,
    available: true,
  };
  if (req.query.city !== undefined) filters.city = city(req.query.city);
  if (req.query.profession !== undefined)
    filters.profession = text(req.query.profession);
  const { skip, limit } = page(req.query, 50);
  res.json(
    await User.find(filters)
      .select('name city profession experience rating profilePicture')
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  );
}
async function verifyProfessional(req, res) {
  check(typeof req.body.verified === 'boolean');
  const user = await User.findOneAndUpdate(
    {
      _id: id(req.params.id),
      role: 'professional',
      active: { $ne: false },
      profession: { $type: 'string', $ne: '' },
    },
    {
      $set: {
        verified: req.body.verified,
        verifiedBy: req.user._id,
        verifiedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  ).select('name verified');
  check(user, 'Eligible professional not found', 404, 'NOT_FOUND');
  res.json(user);
}
module.exports = {
  getUserProfile,
  updateUserProfile,
  getProfessionals,
  verifyProfessional,
};
