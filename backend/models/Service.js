const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  priceType: { type: String, enum: ['fixed', 'hourly', 'per_service'], default: 'fixed' },
  location: { type: String, trim: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  images: [{ type: String }], // Array of image URLs
  duration: { type: Number }, // in minutes
  inclusions: [{ type: String }], // What's included in the service
  exclusions: [{ type: String }], // What's not included
  requirements: [{ type: String }], // Customer requirements
  tags: [{ type: String }], // Search tags
  isActive: { type: Boolean, default: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalBookings: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Service', serviceSchema);
