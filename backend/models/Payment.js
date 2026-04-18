const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, enum: ['online', 'cash', 'card'], required: true, default: 'online' },
  transactionId: { type: String },
  refundTransactionId: { type: String },
  gateway: { type: String, default: 'mock' },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  refundedAt: { type: Date },
});

module.exports = mongoose.model('Payment', paymentSchema);
