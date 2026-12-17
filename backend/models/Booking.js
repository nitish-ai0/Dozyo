const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  professional: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  timeSlot: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  address: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending',
  },
  endAt: Date,
  occupied: { type: [Date], default: undefined, select: false },
  requestKey: { type: String, select: false },
  fingerprint: { type: String, select: false },
  quantity: Number,
  extras: [String],
  pricing: {
    basePaise: Number,
    extrasPaise: Number,
    feePaise: Number,
    taxPaise: Number,
    totalPaise: Number,
  },
  history: [
    {
      _id: false,
      from: String,
      to: String,
      actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      at: Date,
      reason: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

bookingSchema.index({ customer: 1, date: -1 }, { name: 'customer_dates' });
bookingSchema.index(
  { professional: 1, date: -1 },
  { name: 'professional_dates' },
);
bookingSchema.index(
  { customer: 1, requestKey: 1 },
  {
    unique: true,
    partialFilterExpression: { requestKey: { $type: 'string' } },
    name: 'booking_request',
  },
);
bookingSchema.index(
  { customer: 1, service: 1, occupied: 1 },
  {
    unique: true,
    partialFilterExpression: { occupied: { $exists: true } },
    name: 'customer_reservation',
  },
);
bookingSchema.index(
  { professional: 1, occupied: 1 },
  {
    unique: true,
    partialFilterExpression: {
      professional: { $type: 'objectId' },
      occupied: { $exists: true },
    },
    name: 'professional_reservation',
  },
);
module.exports = mongoose.model('Booking', bookingSchema);
