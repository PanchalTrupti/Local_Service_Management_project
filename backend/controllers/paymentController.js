const { validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

exports.createPayment = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  try {
    const { bookingId, token, paymentMethod = 'online' } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    
    const payment = await Payment.findOne({ booking: bookingId });
    if (!payment) return res.status(404).json({ message: 'Payment record not found' });

    // Handle different payment methods
    if (paymentMethod === 'cash') {
      // Cash payment - mark as pending until provider confirms
      payment.status = 'pending';
      payment.paymentMethod = 'cash';
      payment.notes = 'Payment to be made in cash to provider';
      booking.paymentMethod = 'cash';
      booking.paymentStatus = 'pending';
    } else if (paymentMethod === 'card') {
      // Card payment - simulate payment gateway
      if (!token) {
        payment.status = 'failed';
        await payment.save();
        booking.paymentStatus = 'failed';
        await booking.save();
        return res.status(400).json({ message: 'Payment failed - card token missing' });
      }
      
      // Simulate card payment success
      payment.status = 'success';
      payment.paymentMethod = 'card';
      payment.transactionId = `card_${Date.now()}`;
      booking.paymentMethod = 'card';
      booking.paymentStatus = 'paid';
    } else if (paymentMethod === 'online') {
      // Online payment (UPI, Razorpay, Stripe)
      if (!token) {
        payment.status = 'failed';
        await payment.save();
        booking.paymentStatus = 'failed';
        await booking.save();
        return res.status(400).json({ message: 'Payment failed - token missing' });
      }
      
      // Simulate online payment success
      payment.status = 'success';
      payment.paymentMethod = 'online';
      payment.transactionId = `txn_${Date.now()}`;
      booking.paymentMethod = 'online';
      booking.paymentStatus = 'paid';
    }
    
    await payment.save();
    await booking.save();

    res.json({ 
      message: `Payment initiated with ${paymentMethod} method`, 
      payment, 
      booking,
      paymentDetails: {
        method: paymentMethod,
        amount: booking.totalAmount,
        status: payment.status
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPayment = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  try {
    const { bookingId, transactionId } = req.body;
    const payment = await Payment.findOne({ booking: bookingId, transactionId });
    if (!payment) return res.status(404).json({ message: 'Payment record not found' });

    if (payment.status !== 'success') return res.status(400).json({ message: 'Payment is not successful' });

    res.json({ message: 'Payment is verified' });
  } catch (err) {
    next(err);
  }
};