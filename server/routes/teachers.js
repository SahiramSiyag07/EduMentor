const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Public teachers endpoint (no authentication required)
router.get('/public', async (req, res) => {
  try {
    const { subject, page = 1, limit = 10, search } = req.query;
    
    let query = { role: 'teacher' };
    
    if (subject) {
      query.subjects = { $in: [subject] };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { subjects: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const teachers = await User.find(query)
      .select('-password -otpExpires -resetPasswordToken -resetPasswordExpires')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      teachers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get public teachers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { subject, page = 1, limit = 10, search } = req.query;
    
    let query = { role: 'teacher' };
    
    if (subject) {
      query.subjects = { $in: [subject] };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { subjects: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const teachers = await User.find(query)
      .select('-password -otp -otpExpires -resetPasswordToken -resetPasswordExpires')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      teachers,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/subjects', async (req, res) => {
  try {
    const subjects = await User.distinct('subjects', { 
      role: 'teacher'
    });

    res.json({ subjects });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;

    const teacher = await User.findOne({ 
      _id: teacherId, 
      role: 'teacher' 
    }).select('-password -otp -otpExpires -resetPasswordToken -resetPasswordExpires');

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    console.error('Get teacher error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:teacherId/availability', async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json({
      hourlyRate: teacher.hourlyRate,
      subjects: teacher.subjects
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
