const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const { createPayment, verifyPayment } = require('../controllers/paymentController');

const router = express.Router();

router.post('/create', auth,
  body('bookingId').notEmpty(),
  body('token').optional(),
  body('paymentMethod').optional().isIn(['online', 'cash', 'card']),
  createPayment);

router.post('/verify', auth,
  body('bookingId').notEmpty(),
  body('transactionId').notEmpty(),
  verifyPayment);

module.exports = router;
