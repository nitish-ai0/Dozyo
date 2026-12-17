const { createHash } = require('node:crypto');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');
const { check, id, text, page } = require('../lib/http');
const { active, city, pin, category } = require('../lib/catalog');
const { price, paise } = require('../lib/pricing');
const { appointment, reservation } = require('../lib/appointments');
const publicFields =
  '_id customer professional service date timeSlot endAt status address city pricing totalAmount paymentStatus history quantity extras createdAt';
async function loadService(body) {
  const service = await Service.findOne({
    _id: id(body.service),
    ...active,
  }).lean();
  check(service, 'Service unavailable', 404, 'NOT_FOUND');
  return service;
}
async function preview(req, res) {
  const service = await loadService(req.body);
  const pricing = price(service, req.body, req.app.locals.config);
  res.json({
    service: service._id,
    pricing,
    totalAmount: pricing.totalPaise / 100,
  });
}
function replay(existing, fingerprint, res) {
  check(
    existing.fingerprint === fingerprint,
    'Idempotency key already used',
    409,
    'CONFLICT',
  );
  delete existing.fingerprint;
  return res.status(200).json(existing);
}
async function checkReservation(
  { professional, customer, service, location, date, endAt, exclude },
  session,
) {
  if (professional) {
    // Serialize availability changes and assignment against the same professional.
    const pro = await User.findOneAndUpdate(
      {
        _id: professional,
        role: 'professional',
        active: { $ne: false },
        verified: true,
        available: true,
        city: location,
      },
      { $inc: { assignmentVersion: 1 } },
      { session },
    ).select('profession');
    check(
      pro &&
        pro.profession &&
        category(pro.profession) === category(service.category),
      'Professional unavailable',
      409,
      'UNAVAILABLE',
    );
  }
  const legacy = await Booking.find({
    ...(exclude ? { _id: { $ne: exclude } } : {}),
    status: { $in: ['pending', 'accepted', 'in_progress'] },
    occupied: { $exists: false },
    date: { $lt: endAt },
    $or: [
      { customer, service: service._id },
      ...(professional ? [{ professional }] : []),
    ],
  })
    .select('date endAt service')
    .populate('service', 'duration durationMinutes')
    .session(session)
    .lean();
  check(
    !legacy.some(
      (old) =>
        (old.endAt || reservation(old.date, old.service || {}, 1).endAt) > date,
    ),
    'Appointment unavailable',
    409,
    'CONFLICT',
  );
}
async function assign(req, res) {
  const professional = id(req.body.professional);
  const filter = {
    _id: id(req.params.id),
    status: 'pending',
    professional: null,
    date: { $gt: new Date() },
  };
  const record = await mongoose.connection.transaction(async (session) => {
    const booking = await Booking.findOne(filter)
      .select('+occupied')
      .session(session)
      .lean();
    check(booking, 'Pending booking unavailable', 409, 'CONFLICT');
    const service = await Service.findOne({ _id: booking.service, ...active })
      .session(session)
      .lean();
    check(service, 'Service unavailable', 409, 'UNAVAILABLE');
    const date = appointment(booking.date.toISOString(), booking.timeSlot);
    const timing =
      booking.occupied?.length && booking.endAt
        ? { occupied: booking.occupied, endAt: booking.endAt }
        : reservation(date, service, booking.quantity ?? 1);
    await checkReservation(
      {
        professional,
        service,
        date,
        endAt: timing.endAt,
        customer: booking.customer,
        location: city(booking.city),
        exclude: booking._id,
      },
      session,
    );
    const updated = await Booking.findOneAndUpdate(
      filter,
      {
        $set: { professional, ...timing },
        $push: {
          history: {
            from: 'pending',
            to: 'pending',
            actor: req.user._id,
            at: new Date(),
            reason: 'Professional assigned',
          },
        },
      },
      { session, returnDocument: 'after' },
    );
    check(updated, 'Booking changed', 409, 'CONFLICT');
    return updated;
  });
  res.json(record);
}
async function createBooking(req, res) {
  const b = req.body,
    customer = req.user._id;
  const key = req.get('Idempotency-Key');
  const requestKey = key === undefined ? undefined : text(key, 128, 1);
  const fingerprint = createHash('sha256')
    .update(JSON.stringify(b, Object.keys(b).sort()))
    .digest('hex');
  const prior = () =>
    Booking.findOne({ customer, requestKey })
      .select(publicFields + ' +fingerprint')
      .lean();
  if (requestKey) {
    const existing = await prior();
    if (existing) return replay(existing, fingerprint, res);
  }
  check(
    b.paymentStatus === undefined &&
      b.status === undefined &&
      b.customer === undefined,
    'Unsupported booking field',
  );
  const service = await loadService(b);
  const pricing = price(service, b, req.app.locals.config);
  if (b.totalAmount !== undefined)
    check(
      paise(b.totalAmount) === pricing.totalPaise,
      'Price changed. Request a new quote.',
      409,
      'PRICE_CHANGED',
    );
  const date = appointment(b.date, b.timeSlot);
  const address = text(b.address, 600, 10),
    location = city(b.city);
  const code = b.pin ?? b.pinCode ?? address.match(/,\s*(\d{6})$/)?.[1];
  if (code !== undefined) pin(code);
  if (service.areas?.length)
    check(
      service.areas.some(
        (a) =>
          a.city === location && (!a.pins?.length || a.pins.includes(code)),
      ),
      'Outside service coverage',
      422,
    );
  if (req.app.locals.config.production)
    check(
      service.areas?.length,
      'Coverage not configured for this service',
      422,
    );
  const professional = b.professional == null ? undefined : id(b.professional);
  const quantity = b.quantity ?? 1;
  const { occupied, endAt } = reservation(date, service, quantity);
  const record = {
    customer,
    service: service._id,
    professional,
    date,
    timeSlot: b.timeSlot,
    city: location,
    address,
    quantity,
    extras: b.extras ?? [],
    endAt,
    occupied,
    pricing,
    totalAmount: pricing.totalPaise / 100,
    requestKey,
    fingerprint,
    history: [{ to: 'pending', actor: customer, at: new Date() }],
  };
  async function save(session) {
    await checkReservation(
      { professional, customer, service, location, date, endAt },
      session,
    );
    return new Booking(record).save({ session });
  }
  try {
    const created = professional
      ? await mongoose.connection.transaction(save)
      : await save(null);
    const result = created.toObject();
    delete result.occupied;
    delete result.requestKey;
    delete result.fingerprint;
    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000 && requestKey) {
      const existing = await prior();
      if (existing) return replay(existing, fingerprint, res);
    }
    throw err;
  }
}
function list(pro) {
  return async (req, res) => {
    const filter = pro
      ? req.user.role === 'admin'
        ? {}
        : { professional: req.user._id }
      : { customer: req.user._id };
    const { skip, limit } = page(req.query, req.user.role === 'admin' ? 50 : 0);
    res.json(
      await Booking.find(filter)
        .select(publicFields)
        .sort({ date: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate('service', 'title category price image duration')
        .populate(pro ? 'customer' : 'professional', 'name phone')
        .lean(),
    );
  };
}
const transitions = {
  pending: ['accepted', 'cancelled'],
  accepted: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};
async function change(req, res, cancel = false) {
  const status = cancel ? 'cancelled' : req.body.status;
  check(
    typeof status === 'string' && Object.hasOwn(transitions, status),
    'Invalid booking status',
  );
  const owner = { _id: id(req.params.id) };
  if (req.user.role === 'professional') owner.professional = req.user._id;
  if (req.user.role === 'customer') owner.customer = req.user._id;
  const current = await Booking.findOne(owner)
    .select('status professional date')
    .lean();
  check(current, 'Booking not found', 404, 'NOT_FOUND');
  check(
    transitions[current.status]?.includes(status),
    'Invalid booking transition',
    409,
    'INVALID_TRANSITION',
  );
  if (status === 'accepted') {
    check(
      current.professional,
      'Assign a professional first',
      409,
      'NO_ASSIGNMENT',
    );
    check(
      await User.exists({
        _id: current.professional,
        role: 'professional',
        active: { $ne: false },
        verified: true,
        available: true,
      }),
      'Professional unavailable',
      409,
      'UNAVAILABLE',
    );
  }
  if (status === 'in_progress')
    check(
      current.date <= new Date(),
      'Appointment has not started',
      409,
      'INVALID_TRANSITION',
    );
  if (cancel)
    check(
      current.date > new Date(),
      'Appointment already started',
      409,
      'INVALID_TRANSITION',
    );
  const reason =
    req.body.reason === undefined ? undefined : text(req.body.reason, 300);
  const update = {
    $set: { status },
    $push: {
      history: {
        from: current.status,
        to: status,
        actor: req.user._id,
        at: new Date(),
        reason,
      },
    },
  };
  if (status === 'cancelled') update.$unset = { occupied: 1 };
  const booking = await Booking.findOneAndUpdate(
    { ...owner, status: current.status },
    update,
    { runValidators: true, returnDocument: 'after' },
  );
  check(booking, 'Booking changed. Reload and retry.', 409, 'CONFLICT');
  res.json(booking);
}
module.exports = {
  assign,
  createBooking,
  preview,
  getMyBookings: list(false),
  getProBookings: list(true),
  updateBookingStatus: (req, res) => change(req, res),
  cancel: (req, res) => change(req, res, true),
};
