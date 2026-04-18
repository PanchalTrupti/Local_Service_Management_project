const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, enum: ['online', 'cash', 'card'], default: 'online' },
  providerResponse: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  rejectionReason: { type: String },
  refundStatus: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
  refundAmount: { type: Number, default: 0 },
  refundProcessedAt: { type: Date },
  totalAmount: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
});

module.exports = mongoose.model('Booking', bookingSchema);
