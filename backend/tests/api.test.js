const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const { MongoMemoryReplSet } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const connect = require('../config/db');
const createApp = require('../app');
const settings = require('../config/settings');
const migration = require('../migrations/indexes');
const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Challenge = require('../models/Challenge');
const { price } = require('../lib/pricing');
const config = settings({
  MONGO_URI: 'mongodb://127.0.0.1/test',
  JWT_SECRET: randomBytes(48).toString('hex'),
});
const codes = new Map();
config.deliver = async (phone, otp) => {
  codes.set(phone, otp);
};
const sign = (user, expiresIn = '10m') =>
  jwt.sign({ id: String(user._id), version: 0 }, config.secret, { expiresIn });
let db, server, root, customer, other, pro, admin, second, service, request;
let healthy = true;
async function api(
  path,
  status,
  token,
  body,
  method = body ? 'POST' : 'GET',
  headers = {},
) {
  const r = await fetch(root + path, {
    method,
    headers: {
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = r.status === 204 ? null : await r.json();
  if (status)
    assert.equal(
      r.status,
      status,
      path + ' ' + r.status + ' ' + (result?.message || ''),
    );
  if (r.status >= 400) {
    assert.equal(result.success, false);
    assert.ok(result.code);
    assert.ok(!result.stack);
  }
  return { status: r.status, result, headers: r.headers };
}
before(async () => {
  db = await MongoMemoryReplSet.create({
    binary: { version: '8.0.12' },
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  const uri = db.getUri('isolated_dozyo');
  assert.match(uri, /^mongodb:\/\/127\.0\.0\.1:\d+\/isolated_dozyo/);
  await connect(uri);
  await migration.up();
  await migration.verify();
  const app = createApp(
    config,
    async (probe) =>
      healthy && (!probe || !!(await mongoose.connection.db.admin().ping()).ok),
  );
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  root = 'http://127.0.0.1:' + server.address().port + '/api';
  const accounts = await User.create(
    ['customer', 'customer', 'professional', 'admin', 'professional'].map(
      (role, i) => ({
        phone: '900000000' + i,
        role,
        city: 'Raipur',
        name: 'Example',
        verified: true,
        available: true,
        profession: 'Plumbing',
      }),
    ),
  );
  [customer, other, pro, admin, second] = accounts.map((user) => ({
    ...user.toObject(),
    token: sign(user),
  }));
  const response = await api('/services', 201, admin.token, {
    title: 'Faucet Repair',
    description: 'Tap repair labour',
    price: 129,
    category: 'Plumbers',
    duration: '180 mins',
    areas: [{ city: 'Raipur', pins: ['492001'] }],
    addons: [{ name: 'Spindle', price: 149 }],
  });
  service = response.result;
  request = {
    service: service._id,
    city: 'Raipur',
    address: 'Synthetic street, 492001',
    timeSlot: '09:00',
    date: '2099-01-01T09:00:00+05:30',
    totalAmount: 178,
  };
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  if (db) await db.stop();
});
test('health, readiness, CORS, invalid inputs and safe errors', async () => {
  healthy = false;
  await api('/health', 200);
  await api('/ready', 503);
  healthy = true;
  const { headers } = await api('/ready', 200);
  assert.equal(headers.get('x-powered-by'), null);
  await api('/services', 403, null, null, 'GET', {
    Origin: 'https://example.invalid',
  });
  await api('/missing', 404);
  await api('/services', 413, null, { description: 'x'.repeat(34000) });
  assert.throws(() => settings({ NODE_ENV: 'production' }), /MONGO_URI/);
});
test('OTP registration, atomic consumption, no duplicate account, profile, logout', async () => {
  const phone = '9888888888';
  await api('/auth/send-otp', 200, null, { phone });
  await api('/auth/send-otp', 429, null, { phone });
  const verify = () =>
    api('/auth/verify-otp', null, null, { phone, otp: codes.get(phone) });
  const pair = await Promise.all([verify(), verify()]);
  assert.deepEqual(pair.map((x) => x.status).sort(), [200, 401]);
  const token = pair.find((x) => x.status === 200).result.token;
  const { result } = await api(
    '/users/profile',
    200,
    token,
    { name: 'Sample Customer', email: 'test@example.invalid' },
    'PUT',
  );
  assert.equal(result.name, 'Sample Customer');
  assert.ok(!('sessionVersion' in result));
  await api('/users/profile', 400, token, { role: 'admin' }, 'PUT');
  await api('/auth/logout', 204, token, {});
  await api('/auth/me', 401, token);
  await Challenge.updateMany({}, { $set: { retryAt: new Date(0) } });
  await api('/auth/send-otp', 200, null, { phone });
  const login = await api('/auth/verify-otp', 200, null, {
    phone,
    otp: codes.get(phone),
    role: 'professional',
  });
  assert.equal(login.result.role, 'customer');
  assert.equal(await User.countDocuments({ phone }), 1);
  await api('/auth/me', 200, login.result.token);
});
test('expired, malformed and deleted user sessions', async () => {
  for (const token of [
    sign(customer, -1),
    sign({ _id: new mongoose.Types.ObjectId() }),
    'invalid',
    null,
  ])
    await api('/auth/me', 401, token);
});
test('OTP failures, expiry, attempt limit and delivery errors', async () => {
  const phone = '9777777777';
  await api('/auth/send-otp', 200, null, { phone });
  for (let n = 0; n < 5; n++)
    await api('/auth/verify-otp', 401, null, { phone, otp: '000000' });
  await api('/auth/verify-otp', 401, null, { phone, otp: codes.get(phone) });
  await Challenge.updateMany({}, { $set: { retryAt: new Date(0) } });
  await api('/auth/send-otp', 200, null, { phone });
  await Challenge.updateMany({}, { $set: { expiresAt: new Date(0) } });
  await api('/auth/verify-otp', 401, null, { phone, otp: codes.get(phone) });
  const previous = config.deliver;
  try {
    config.deliver = async () => {
      throw Error('mock failure');
    };
    await api('/auth/send-otp', 502, null, { phone: '9666666666' });
  } finally {
    config.deliver = previous;
  }
});
test('catalog aliases, search, pagination, price and service coverage', async () => {
  for (const path of [
    '/services',
    '/services?category=9',
    '/categories/plumbers/services',
    '/services/search?q=FaUcEt&max=130&city=raipur&pin=492001',
    '/services?page=1&limit=1',
  ]) {
    const { result } = await api(path, 200);
    assert.equal(result[0]._id, service._id);
  }
  for (const q of [
    'maxPrice=128',
    'city=Durg',
    'pin=492002',
    'page=2&limit=1',
    'q=%5B',
  ])
    assert.equal((await api('/services?' + q, 200)).result.length, 0);
  assert.equal((await api('/categories', 200)).result[0].count, 1);
  await api('/services/' + service._id, 200);
  await api('/services/nope', 400);
  await api('/services?pin=123', 400);
  await api('/services', 403, customer.token, {});
  await api('/services', 403, pro.token, {});
});
test('server pricing, add-ons, discounts and payment fields', async () => {
  const example = { ...config, taxBps: 500 };
  assert.equal(price(service, {}, example).totalPaise, 18400);
  assert.equal(
    price(service, { extras: ['Spindle'] }, example).totalPaise,
    34100,
  );
  assert.equal(
    (
      await api('/bookings/preview', 200, customer.token, {
        service: service._id,
        extras: ['Spindle'],
        quantity: 2,
      })
    ).result.totalAmount,
    605,
  );
  for (const [patch, status] of [
    [{ totalAmount: 1 }, 409],
    [{ paymentStatus: 'completed' }, 400],
    [{ coupon: 'DOZYO200' }, 422],
    [{ quantity: 0 }, 400],
    [{ extras: ['Spindle', 'Spindle'] }, 400],
    [{ city: 'Durg' }, 422],
    [{ timeSlot: '10:00' }, 400],
    [{ date: '2020-01-01' }, 422],
    [{ date: '2099-02-31' }, 400],
  ])
    await api('/bookings', status, customer.token, { ...request, ...patch });
  assert.equal(await Booking.countDocuments(), 0);
});
test('concurrent retries are idempotent and cancellation releases reservation', async () => {
  const create = () =>
    api('/bookings', null, customer.token, request, 'POST', {
      'Idempotency-Key': 'example',
    });
  const pair = await Promise.all([create(), create()]);
  assert.deepEqual(pair.map((x) => x.status).sort(), [200, 201]);
  const row = pair[0].result;
  assert.equal(row._id, pair[1].result._id);
  assert.equal(row.paymentStatus, 'pending');
  assert.ok(!row.requestKey && !row.occupied && !row.fingerprint);
  await api('/bookings', 409, customer.token, request);
  await api('/bookings/' + row._id + '/cancel', 404, other.token, {}, 'PUT');
  await api('/bookings/' + row._id + '/cancel', 200, customer.token, {}, 'PUT');
  await api(
    '/bookings/' + row._id + '/status',
    409,
    admin.token,
    { status: 'completed' },
    'PUT',
  );
  await api('/bookings', 201, customer.token, request);
  assert.equal(
    (await api('/bookings/mybookings', 200, other.token)).result.length,
    0,
  );
});
test('professional conflicts, ownership, transitions and history', async () => {
  const payload = { ...request, date: '2099-01-03', professional: pro._id };
  const results = await Promise.all([
    api('/bookings', null, customer.token, payload),
    api('/bookings', null, other.token, { ...payload, timeSlot: '11:00' }),
  ]);
  assert.deepEqual(results.map((x) => x.status).sort(), [201, 409]);
  const row = results.find((x) => x.status === 201).result;
  const change = (status, token, expected) =>
    api('/bookings/' + row._id + '/status', expected, token, { status }, 'PUT');
  await change('accepted', second.token, 404);
  await change('accepted', customer.token, 403);
  await change('completed', pro.token, 409);
  await change('accepted', pro.token, 200);
  await change('in_progress', pro.token, 409);
  await Booking.updateOne(
    { _id: row._id },
    { $set: { date: new Date(Date.now() - 60000) } },
  );
  await change('in_progress', pro.token, 200);
  const done = await change('completed', pro.token, 200);
  assert.equal(done.result.history.length, 4);
  await change('cancelled', admin.token, 409);
  await api('/bookings/pro', 200, admin.token);
  await api('/bookings/pro', 403, customer.token);
});
test('admin assignment checks availability and rejects reassignment', async () => {
  const { result } = await api('/bookings', 201, other.token, {
    ...request,
    date: '2099-02-20',
  });
  const path = '/bookings/' + result._id + '/assign';
  await api(path, 403, other.token, { professional: pro._id }, 'PUT');
  await api(path, 200, admin.token, { professional: pro._id }, 'PUT');
  await api(path, 409, admin.token, { professional: second._id }, 'PUT');
  await api('/bookings', 409, customer.token, {
    ...request,
    date: '2099-02-20',
    professional: pro._id,
  });
});
test('professional availability, admin verification and public privacy', async () => {
  const directory = await api('/users/professionals', 200);
  assert.equal(directory.result.length, 2);
  assert.ok(!directory.result[0].phone && !directory.result[0].email);
  await api(
    '/users/profile',
    200,
    second.token,
    { available: false, experience: 0 },
    'PUT',
  );
  await api('/bookings', 409, customer.token, {
    ...request,
    date: '2099-02-01',
    professional: second._id,
  });
  const url = '/users/professionals/' + pro._id + '/verification';
  await api(url, 403, pro.token, { verified: true }, 'PUT');
  await api(url, 200, admin.token, { verified: false }, 'PUT');
  assert.equal((await api('/users/professionals', 200)).result.length, 0);
});
test('admin summary separates completed value from payment flags', async () => {
  await api('/admin/overview', 403, customer.token);
  const { result } = await api('/admin/overview', 200, admin.token);
  assert.equal(result.professionals, 2);
  assert.equal(result.bookings, 4);
  assert.equal(result.byStatus.cancelled, 1);
  assert.equal(result.completedValuePaise, 17800);
  assert.equal(result.completedWithPaymentFlag, 0);
});
test('inactive services, duplicate keys and suspended accounts', async () => {
  await Service.updateOne({ _id: service._id }, { $set: { active: false } });
  await api('/services/' + service._id, 404);
  await api('/bookings', 404, customer.token, request);
  await Service.updateOne({ _id: service._id }, { $set: { active: true } });
  await api(
    '/bookings',
    409,
    customer.token,
    { ...request, date: '2099-01-25' },
    'POST',
    { 'Idempotency-Key': 'example' },
  );
  await User.updateOne({ _id: other._id }, { $set: { active: false } });
  await api('/auth/me', 401, other.token);
});
test('OTP throttle and public API response validation', async () => {
  const phone = '9555555555';
  await api('/auth/send-otp', 200, null, { phone });
  for (let n = 0; n < 5; n++) await api('/auth/send-otp', 429, null, { phone });
  const r = await fetch(root + '/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).code, 'VALIDATION_ERROR');
  await api('/auth/send-otp', 400, null, { phone: 'abc' });
  const before = await User.countDocuments();
  await api('/auth/verify-otp', 400, null, {
    phone,
    role: 'admin',
    otp: codes.get(phone),
  });
  assert.equal(await User.countDocuments(), before);
});
test('eligibility and pricing under explicit production settings', async () => {
  const local = {
    NODE_ENV: 'production',
    MONGO_URI: 'mongodb://127.0.0.1/test',
    JWT_SECRET: config.secret,
    CORS_ORIGINS: 'https://example.invalid',
  };
  assert.throws(() => settings(local), /OTP_WEBHOOK/);
  const configured = settings({
    ...local,
    OTP_WEBHOOK_URL: 'https://example.invalid',
    OTP_WEBHOOK_TOKEN: 'synthetic',
    TAX_BPS: '500',
  });
  assert.equal(price(service, {}, configured).totalPaise, 18400);
  const old = await Service.create({
    title: 'Example',
    description: 'Example service',
    category: '7',
    price: 129,
  });
  config.production = true;
  try {
    await api('/bookings', 422, customer.token, {
      ...request,
      service: old._id,
      date: '2099-03-03',
    });
  } finally {
    config.production = false;
  }
});
test('entry point connects only to isolated MongoDB and exposes readiness', async () => {
  const original = { ...process.env };
  try {
    Object.assign(process.env, {
      NODE_ENV: 'test',
      VERCEL: '',
      MONGO_URI: db.getUri('isolated_dozyo'),
      JWT_SECRET: config.secret,
      OTP_WEBHOOK_URL: '',
      OTP_WEBHOOK_TOKEN: '',
      CORS_ORIGINS: 'http://localhost:5173',
      PORT: '5000',
      TAX_BPS: '',
      PLATFORM_FEE_PAISE: '4900',
    });
    const instance = require('../server').listen(0, '127.0.0.1');
    try {
      await once(instance, 'listening');
      const reply = await fetch(
        'http://127.0.0.1:' + instance.address().port + '/api/ready',
      );
      assert.equal(reply.status, 200);
    } finally {
      await new Promise((resolve) => instance.close(resolve));
    }
  } finally {
    for (const key of Object.keys(process.env))
      if (!(key in original)) delete process.env[key];
    Object.assign(process.env, original);
  }
});
test('reversible migration and isolated query plan comparison', async () => {
  await Booking.insertMany(
    Array.from({ length: 200 }, () => ({
      customer: new mongoose.Types.ObjectId(),
      service: service._id,
      city: 'Raipur',
      address: 'Test street',
      timeSlot: '09:00',
      date: new Date('2099-04-01'),
      totalAmount: 178,
    })),
  );
  const stats = async () =>
    (
      await Booking.find({ customer: customer._id })
        .sort({ date: -1 })
        .explain('executionStats')
    ).executionStats;
  await migration.down();
  const before = await stats();
  await migration.up();
  await migration.verify();
  const after = await stats();
  console.log(
    'Booking documents examined',
    before.totalDocsExamined,
    after.totalDocsExamined,
  );
  assert.ok(after.totalDocsExamined < before.totalDocsExamined);
});
