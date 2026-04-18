const express = require('express');
const { body } = require('express-validator');
const { createReview, getProviderReviews } = require('../controllers/reviewController');
const { auth, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, authorizeRoles('customer'),
  body('bookingId').notEmpty(),
  body('rating').isInt({ min: 1, max: 5 }),
  createReview);

router.get('/provider/:providerId', getProviderReviews);

module.exports = router;
