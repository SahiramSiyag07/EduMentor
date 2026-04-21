const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const User = require('../models/User');
const router = express.Router();

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

router.post('/', [
  authMiddleware,
  body('teacher').isMongoId().withMessage('Valid teacher ID is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required (HH:MM)'),
  body('endTime').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required (HH:MM)'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { teacher, subject, date, startTime, endTime, notes } = req.body;

    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can create bookings' });
    }

    const teacherUser = await User.findById(teacher);
    if (!teacherUser || teacherUser.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const start = new Date(`${date} ${startTime}`);
    const end = new Date(`${date} ${endTime}`);
    const duration = (end - start) / (1000 * 60 * 60);

    if (duration <= 0) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    const existingBooking = await Booking.findOne({
      teacher,
      date: new Date(date),
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'Teacher is already booked at this time' });
    }

    const price = duration * teacherUser.hourlyRate;

    const booking = new Booking({
      student: req.user._id,
      teacher,
      subject,
      date: new Date(date),
      startTime,
      endTime,
      duration,
      price,
      notes
    });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('student', 'name email')
      .populate('teacher', 'name email');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/my-bookings', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('student', 'name email avatar')
      .populate('teacher', 'name email avatar')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ date: -1, startTime: -1 });

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:bookingId/status', [
  authMiddleware,
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected'),
  body('rejectionReason').optional().isLength({ max: 500 }).withMessage('Rejection reason must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId } = req.params;
    const { status, rejectionReason } = req.body;

    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Only teachers can update booking status' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own bookings' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking status cannot be updated' });
    }

    booking.status = status;
    if (status === 'rejected' && rejectionReason) {
      booking.rejectionReason = rejectionReason;
    }

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('student', 'name email')
      .populate('teacher', 'name email');

    res.json({
      message: `Booking ${status} successfully`,
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:bookingId/payment', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own bookings' });
    }

    if (booking.status !== 'accepted') {
      return res.status(400).json({ message: 'Payment can only be made for accepted bookings' });
    }

    booking.paymentStatus = 'paid';
    await booking.save();

    res.json({
      message: 'Payment successful',
      booking
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:bookingId', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.student.toString() !== req.user._id.toString() && 
        booking.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own bookings' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed bookings' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
