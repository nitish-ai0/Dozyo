const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  duration: {
    type: String,
    default: '1 hr',
  },
  rating: {
    type: Number,
    default: 0,
  },
  reviews: {
    type: Number,
    default: 0,
  },
  active: { type: Boolean, default: true },
  available: { type: Boolean, default: true },
  areas: [
    { _id: false, city: { type: String, required: true }, pins: [String] },
  ],
  addons: [
    {
      _id: false,
      name: { type: String, required: true },
      pricePaise: { type: Number, required: true, min: 0 },
    },
  ],
  durationMinutes: { type: Number, min: 1, max: 10080 },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

serviceSchema.index(
  { category: 1, price: 1 },
  { name: 'category_price', collation: { locale: 'en', strength: 2 } },
);
serviceSchema.index({ 'areas.city': 1 }, { name: 'coverage' });
module.exports = mongoose.model('Service', serviceSchema);
