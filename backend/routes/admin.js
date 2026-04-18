const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, getAllBookings, getAllServices } = require('../controllers/adminController');
const { auth, authorizeRoles } = require('../middleware/auth');

router.use(auth, authorizeRoles('admin'));

router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/bookings', getAllBookings);
router.get('/services', getAllServices);

module.exports = router;
