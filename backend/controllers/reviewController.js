const { validationResult } = require('express-validator');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

exports.createReview = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  try {
    const { bookingId, rating, comment } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    if (booking.status !== 'completed') return res.status(400).json({ message: 'Booking not completed' });

    const existing = await Review.findOne({ booking: bookingId });
    if (existing) return res.status(400).json({ message: 'Review already exists' });

    const review = new Review({ booking: bookingId, customer: req.user._id, service: booking.service, provider: booking.provider, rating, comment });
    await review.save();

    booking.review = review._id;
    await booking.save();

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

exports.getProviderReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ provider: req.params.providerId }).populate('customer', 'name');
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};