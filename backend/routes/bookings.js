const express = require('express');
const { body } = require('express-validator');
const { createBooking, getUserBookings, getBooking, updateStatus, cancelBooking, acceptBooking, rejectBooking } = require('../controllers/bookingController');
const { auth, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, authorizeRoles('customer'),
  body('serviceId').notEmpty(),
  body('date').notEmpty(),
  createBooking);

router.get('/', auth, getUserBookings);
router.get('/:id', auth, getBooking);
router.put('/:id/status', auth, authorizeRoles('provider', 'admin'),
  body('status').isIn(['pending', 'in_progress', 'completed', 'cancelled', 'confirmed']),
  updateStatus);
router.put('/:id/cancel', auth, authorizeRoles('customer', 'admin'), cancelBooking);
router.put('/:id/accept', auth, authorizeRoles('provider', 'admin'), acceptBooking);
router.put('/:id/reject', auth, authorizeRoles('provider', 'admin'),
  body('rejectionReason').optional().isString(),
  rejectBooking);

module.exports = router;
