const router = require('express').Router();
const bookings = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.use(protect);
router.post('/', authorize('customer'), bookings.createBooking);
router.post('/preview', authorize('customer'), bookings.preview);
router.get('/mybookings', bookings.getMyBookings);
router.get('/pro', authorize('professional', 'admin'), bookings.getProBookings);
router.put('/:id/assign', authorize('admin'), bookings.assign);
router.put(
  '/:id/status',
  authorize('professional', 'admin'),
  bookings.updateBookingStatus,
);
router.put('/:id/cancel', authorize('customer'), bookings.cancel);
module.exports = router;
