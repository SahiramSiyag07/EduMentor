const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Meeting = require('../models/Meeting');
const Booking = require('../models/Booking');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/meetings/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }
});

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

router.post('/create', [
  authMiddleware,
  body('booking').isMongoId().withMessage('Valid booking ID is required'),
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { booking, title } = req.body;

    const bookingDoc = await Booking.findById(booking).populate('student teacher');
    if (!bookingDoc) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    console.log('Found booking:', bookingDoc);
    console.log('Booking status:', bookingDoc.status);
    console.log('Booking payment status:', bookingDoc.paymentStatus);
    console.log('User role:', req.user.role);
    console.log('User ID:', req.user._id);
    console.log('Booking student:', bookingDoc.student);
    console.log('Booking teacher:', bookingDoc.teacher);

    if (bookingDoc.student._id.toString() !== req.user._id.toString() && 
        bookingDoc.teacher._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only create meetings for your own bookings' });
    }

    if (bookingDoc.status !== 'accepted' || bookingDoc.paymentStatus !== 'paid') {
      return res.status(400).json({ 
        message: 'Meeting can only be created for accepted and paid bookings',
        details: `Current status: ${bookingDoc.status}, payment status: ${bookingDoc.paymentStatus}`
      });
    }

    const existingMeeting = await Meeting.findOne({ booking });
    if (existingMeeting) {
      return res.status(400).json({ message: 'Meeting already exists for this booking' });
    }

    // Validate booking date and time
    if (!bookingDoc.date || !bookingDoc.startTime) {
      return res.status(400).json({ 
        message: 'Booking must have date and start time',
        details: `Date: ${bookingDoc.date}, Start time: ${bookingDoc.startTime}`
      });
    }

    // Convert date to string if it's a Date object
    const dateString = bookingDoc.date instanceof Date 
      ? bookingDoc.date.toISOString().split('T')[0] // Get YYYY-MM-DD format
      : bookingDoc.date.toString();

    console.log('Date string:', dateString);
    console.log('Start time:', bookingDoc.startTime);

    const meetingStartTime = new Date(`${dateString} ${bookingDoc.startTime}`);
    if (isNaN(meetingStartTime.getTime())) {
      return res.status(400).json({ 
        message: 'Invalid booking date or time format',
        details: `Date: ${dateString}, Start time: ${bookingDoc.startTime}`
      });
    }

    // Generate meeting ID manually to ensure it's always present
    const generateMeetingId = () => {
      return Math.random().toString(36).substring(2, 15) + 
             Math.random().toString(36).substring(2, 15);
    };

    const meeting = new Meeting({
      booking,
      host: req.user._id,
      title,
      meetingId: generateMeetingId(), // Manually generate meetingId
      startTime: new Date(`${dateString} ${bookingDoc.startTime}`),
      participants: [
        { user: bookingDoc.student._id },
        { user: bookingDoc.teacher._id }
      ]
    });

    console.log('Creating meeting with ID:', meeting.meetingId);

    await meeting.save();

    const populatedMeeting = await Meeting.findById(meeting._id)
      .populate('host', 'name avatar')
      .populate('participants.user', 'name avatar')
      .populate('booking', 'date startTime endTime subject');

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting: populatedMeeting
    });
  } catch (error) {
    console.error('Create meeting error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Send more detailed error response for debugging
    res.status(500).json({ 
      message: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.get('/my-meetings', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {
      'participants.user': req.user._id
    };
    
    if (status) {
      query.status = status;
    }

    const meetings = await Meeting.find(query)
      .populate('host', 'name avatar')
      .populate('participants.user', 'name avatar')
      .populate('booking', 'date startTime endTime subject')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ startTime: -1 });

    const total = await Meeting.countDocuments(query);

    res.json({
      meetings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:meetingId', authMiddleware, async (req, res) => {
  try {
    const { meetingId } = req.params;

    // First try to find as a meeting
    let meeting = await Meeting.findById(meetingId)
      .populate('host', 'name avatar')
      .populate('participants.user', 'name avatar')
      .populate('booking', 'date startTime endTime subject');

    // If not found as meeting, try to find as booking and create meeting
    if (!meeting) {
      const booking = await Booking.findById(meetingId).populate('student teacher');
      if (!booking) {
        return res.status(404).json({ message: 'Meeting or booking not found' });
      }

      // Check if user is part of this booking
      if (booking.student._id.toString() !== req.user._id.toString() && 
          booking.teacher._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You are not authorized to access this meeting' });
      }

      // Check if booking is accepted and paid
      if (booking.status !== 'accepted' || booking.paymentStatus !== 'paid') {
        return res.status(400).json({ message: 'Meeting is not available. Booking must be accepted and paid.' });
      }

      // Check if meeting already exists for this booking
      const existingMeeting = await Meeting.findOne({ booking: bookingId });
      if (existingMeeting) {
        meeting = existingMeeting;
      } else {
        // Create meeting from booking
        meeting = new Meeting({
          booking: bookingId,
          host: booking.teacher._id,
          title: `Session: ${booking.subject}`,
          startTime: new Date(`${booking.date} ${booking.startTime}`),
          endTime: new Date(`${booking.date} ${booking.endTime}`),
          participants: [
            { user: booking.student._id },
            { user: booking.teacher._id }
          ]
        });
        await meeting.save();
      }

      // Populate the newly created meeting
      meeting = await Meeting.findById(meeting._id)
        .populate('host', 'name avatar')
        .populate('participants.user', 'name avatar')
        .populate('booking', 'date startTime endTime subject');
    }

    // Check if user is participant
    const isParticipant = meeting.participants.some(
      p => p.user._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    res.json({ meeting });
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:meetingId/join', authMiddleware, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isParticipant = meeting.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    if (meeting.status === 'ended') {
      return res.status(400).json({ message: 'Meeting has already ended' });
    }

    if (meeting.status === 'scheduled') {
      meeting.status = 'ongoing';
      meeting.startTime = new Date();
    }

    const participantIndex = meeting.participants.findIndex(
      p => p.user.toString() === req.user._id.toString()
    );

    if (participantIndex !== -1) {
      meeting.participants[participantIndex].joinedAt = new Date();
      meeting.participants[participantIndex].leftAt = null;
    }

    await meeting.save();

    res.json({
      message: 'Joined meeting successfully',
      meetingId: meeting.meetingId,
      status: meeting.status
    });
  } catch (error) {
    console.error('Join meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:meetingId/leave', authMiddleware, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const participantIndex = meeting.participants.findIndex(
      p => p.user.toString() === req.user._id.toString()
    );

    if (participantIndex !== -1) {
      meeting.participants[participantIndex].leftAt = new Date();
    }

    const allLeft = meeting.participants.every(p => p.leftAt !== null);
    if (allLeft) {
      meeting.status = 'ended';
      meeting.endTime = new Date();
    }

    await meeting.save();

    res.json({ message: 'Left meeting successfully' });
  } catch (error) {
    console.error('Leave meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:meetingId/notes', [
  authMiddleware,
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Content must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { meetingId } = req.params;
    const { content } = req.body;

    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isParticipant = meeting.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    meeting.notes.push({
      user: req.user._id,
      content,
      timestamp: new Date()
    });

    await meeting.save();

    const populatedMeeting = await Meeting.findById(meeting._id)
      .populate('notes.user', 'name avatar');

    res.status(201).json({
      message: 'Note added successfully',
      notes: populatedMeeting.notes
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:meetingId/upload-file', [authMiddleware, upload.single('file')], async (req, res) => {
  try {
    const { meetingId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isParticipant = meeting.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    meeting.sharedFiles.push({
      user: req.user._id,
      fileName: req.file.originalname,
      fileUrl: `/uploads/meetings/${req.file.filename}`,
      fileSize: req.file.size,
      uploadedAt: new Date()
    });

    await meeting.save();

    const populatedMeeting = await Meeting.findById(meeting._id)
      .populate('sharedFiles.user', 'name avatar');

    res.status(201).json({
      message: 'File uploaded successfully',
      files: populatedMeeting.sharedFiles
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:meetingId/notes', authMiddleware, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findById(meetingId)
      .populate('notes.user', 'name avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isParticipant = meeting.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    res.json({ notes: meeting.notes });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:meetingId/files', authMiddleware, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findById(meetingId)
      .populate('sharedFiles.user', 'name avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const isParticipant = meeting.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this meeting' });
    }

    res.json({ files: meeting.sharedFiles });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
