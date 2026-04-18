const { validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Payment = require('../models/Payment');

exports.createBooking = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { serviceId, date, paymentMethod = 'online' } = req.body;
  try {
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    
    // Validate payment method
    if (!['online', 'cash', 'card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }
    
    const booking = new Booking({
      customer: req.user._id,
      provider: service.provider,
      service: service._id,
      date,
      totalAmount: service.price,
      paymentMethod,
      status: 'pending',
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'pending',
      providerResponse: 'pending',
    });
    await booking.save();
    
    const payment = new Payment({ 
      booking: booking._id, 
      amount: service.price, 
      status: 'pending',
      paymentMethod,
    });
    await payment.save();
    
    res.status(201).json({ booking, payment });
  } catch (err) {
    next(err);
  }
};

exports.getUserBookings = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'customer') filter.customer = req.user._id;
    if (req.user.role === 'provider') filter.provider = req.user._id;

    const bookings = await Booking.find(filter).populate('customer service provider review');
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('customer service provider review');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString() && booking.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const { status } = req.body;
    if (!['pending', 'in_progress', 'completed', 'cancelled', 'confirmed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Only customer can cancel their own booking, or admin
    if (booking.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    // Can't cancel if already completed or cancelled
    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking` });
    }
    
    // Update booking status to cancelled
    booking.status = 'cancelled';
    await booking.save();
    
    // If payment was made, mark it as refunded
    if (booking.paymentStatus === 'paid') {
      const payment = await Payment.findOne({ booking: booking._id });
      if (payment) {
        payment.status = 'refunded';
        await payment.save();
      }
      booking.paymentStatus = 'refunded';
      await booking.save();
    }
    
    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (err) {
    next(err);
  }
};

// Provider accepts booking
exports.acceptBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Only provider can accept their own bookings, or admin
    if (booking.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    // Check if already responded
    if (booking.providerResponse !== 'pending') {
      return res.status(400).json({ message: `Booking already ${booking.providerResponse}` });
    }
    
    // Update provider response
    booking.providerResponse = 'accepted';
    booking.status = 'confirmed';
    booking.updatedAt = new Date();
    await booking.save();
    
    res.json({ message: 'Booking accepted successfully', booking });
  } catch (err) {
    next(err);
  }
};

// Provider rejects booking and triggers refund
exports.rejectBooking = async (req, res, next) => {
  try {
    const { rejectionReason = 'Provider declined the booking' } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Only provider can reject their own bookings, or admin
    if (booking.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    // Check if already responded
    if (booking.providerResponse !== 'pending') {
      return res.status(400).json({ message: `Booking already ${booking.providerResponse}` });
    }
    
    // Update booking status
    booking.providerResponse = 'rejected';
    booking.status = 'rejected';
    booking.rejectionReason = rejectionReason;
    booking.updatedAt = new Date();
    
    // If payment was made or paid, initiate refund
    if (['paid', 'success'].includes(booking.paymentStatus)) {
      booking.paymentStatus = 'refunded';
      booking.refundStatus = 'processed';
      booking.refundAmount = booking.totalAmount;
      booking.refundProcessedAt = new Date();
      
      const payment = await Payment.findOne({ booking: booking._id });
      if (payment) {
        payment.status = 'refunded';
        payment.refundedAt = new Date();
        payment.refundTransactionId = `refund_${Date.now()}`;
        await payment.save();
      }
    }
    
    await booking.save();
    
    res.json({ 
      message: 'Booking rejected and refund processed', 
      booking,
      refundInfo: {
        status: booking.refundStatus,
        amount: booking.refundAmount,
        reason: rejectionReason
      }
    });
  } catch (err) {
    next(err);
  }
};