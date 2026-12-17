const { randomInt, createHmac } = require('node:crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Throttle = require('../models/Throttle');
const { check } = require('../lib/http');
const hash = (req, value) =>
  createHmac('sha256', req.app.locals.config.secret)
    .update(value)
    .digest('hex');
const limited = () =>
  check(false, 'Too many attempts. Try later.', 429, 'RATE_LIMIT');
async function limit(req, res, next) {
  const window = 600000,
    period = Math.floor(Date.now() / window);
  const phone = phoneKey(req);
  const buckets = [
    [req.ip, 60],
    [phone, req.path.includes('send') ? 5 : 20],
  ];
  for (const [identity, maximum] of buckets) {
    const key = hash(req, identity + ':' + req.route.path + ':' + period);
    const doc = await Throttle.findOneAndUpdate(
      { _id: key },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((period + 1) * window) },
      },
      { upsert: true, returnDocument: 'after' },
    );
    if (doc.count > maximum) return limited();
  }
  next();
}
function phoneKey(req) {
  const { phone } = req.body;
  check(
    typeof phone === 'string' && /^[6-9]\d{9}$/.test(phone),
    'Enter a valid Indian mobile number',
  );
  return hash(req, 'phone:' + phone);
}
async function sendOtp(req, res) {
  const key = phoneKey(req);
  const { deliver } = req.app.locals.config;
  check(deliver, 'SMS delivery unavailable', 503, 'UNAVAILABLE');
  const otp = String(randomInt(100000, 1000000)),
    now = Date.now();
  const digest = hash(req, key + ':' + otp);
  try {
    await Challenge.updateOne(
      { _id: key, retryAt: { $lte: new Date(now) } },
      {
        $set: {
          digest,
          tries: 5,
          ready: false,
          retryAt: new Date(now + 30000),
          expiresAt: new Date(now + 300000),
        },
      },
      { upsert: true },
    );
  } catch (err) {
    if (err.code === 11000) return limited();
    throw err;
  }
  try {
    await deliver(req.body.phone, otp);
  } catch {
    check(false, 'Could not deliver code', 502, 'DELIVERY_FAILED');
  }
  await Challenge.updateOne({ _id: key, digest }, { $set: { ready: true } });
  res.json({ local: false });
}
async function verifyOtp(req, res) {
  const key = phoneKey(req);
  const { phone, otp, role = 'customer' } = req.body;
  check(
    ['customer', 'professional'].includes(role) &&
      typeof otp === 'string' &&
      /^\d{6}$/.test(otp),
    'Invalid account type or code format',
  );
  const valid = {
    _id: key,
    ready: true,
    tries: { $gt: 0 },
    expiresAt: { $gt: new Date() },
  };
  const digest = hash(req, key + ':' + otp);
  // Only one verifier can consume the challenge. Retain the cooldown after success.
  const consumed = await Challenge.findOneAndUpdate(
    { ...valid, digest },
    { $set: { ready: false, tries: 0 }, $unset: { digest: 1 } },
  );
  if (!consumed) {
    await Challenge.updateOne(
      { ...valid, digest: { $ne: digest } },
      { $inc: { tries: -1 } },
    );
    check(false, 'Invalid or expired code', 401, 'INVALID_OTP');
  }
  const user = await User.findOneAndUpdate(
    { phone },
    { $setOnInsert: { phone, role } },
    { upsert: true, returnDocument: 'after' },
  ).select('role active +sessionVersion');
  check(user.active !== false, 'Account unavailable', 403, 'FORBIDDEN');
  const token = jwt.sign(
    { id: String(user._id), version: user.sessionVersion ?? 0 },
    req.app.locals.config.secret,
    { algorithm: 'HS256', expiresIn: '30d' },
  );
  res.json({ role: user.role, token });
}
async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } });
  res.sendStatus(204);
}
const getMe = (req, res) => res.json(req.user);
module.exports = { limit, sendOtp, verifyOtp, getMe, logout };
