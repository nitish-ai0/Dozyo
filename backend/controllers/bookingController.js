const Booking = require('../models/Booking');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { service, professional, date, timeSlot, address, city, totalAmount } = req.body;

    if (!service) {
      return res.status(400).json({ message: 'No service items' });
    }

    const booking = new Booking({
      customer: req.user._id,
      service,
      professional,
      date,
      timeSlot,
      address,
      city,
      totalAmount,
    });

    const createdBooking = await booking.save();
    res.status(201).json(createdBooking);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get logged in user's bookings (Customer)
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id }).populate('service').populate('professional', 'name phone');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get professional's bookings
// @route   GET /api/bookings/pro
// @access  Private
const getProBookings = async (req, res) => {
  try {
    if (req.user.role !== 'professional') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const bookings = await Booking.find({ professional: req.user._id }).populate('service').populate('customer', 'name phone');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update booking status (Pro or Admin)
// @route   PUT /api/bookings/:id/status
// @access  Private
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (booking) {
      booking.status = status;
      const updatedBooking = await booking.save();
      res.json(updatedBooking);
    } else {
      res.status(404).json({ message: 'Booking not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getProBookings,
  updateBookingStatus
};
