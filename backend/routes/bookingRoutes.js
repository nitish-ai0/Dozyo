const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getProBookings, updateBookingStatus } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/').post(protect, createBooking);
router.route('/mybookings').get(protect, getMyBookings);
router.route('/pro').get(protect, authorize('professional', 'admin'), getProBookings);
router.route('/:id/status').put(protect, authorize('professional', 'admin'), updateBookingStatus);

module.exports = router;
