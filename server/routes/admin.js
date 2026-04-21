const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Booking = require('../models/Booking');
const Meeting = require('../models/Meeting');
const Message = require('../models/Message');
const AdminActivity = require('../models/AdminActivity');
const AdminPermission = require('../models/AdminPermission');
const { adminAuth, checkPermission, logAdminActivity, adminRateLimit } = require('../middleware/adminSecurity');
const router = express.Router();

// Apply rate limiting to all admin routes
router.use(adminRateLimit);

// Admin login - uses separate Admin model
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find admin in Admin collection
    const adminUser = await Admin.findOne({ email: email.toLowerCase() });
    
    if (!adminUser) {
      await logAdminActivity(null, 'FAILED_LOGIN', 'ADMIN_PANEL', null, {
        email,
        reason: 'Admin not found',
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }, req.ip, req.get('User-Agent'), 'HIGH', false);
      
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if admin is active
    if (!adminUser.isActive) {
      await logAdminActivity(adminUser._id, 'FAILED_LOGIN', 'ADMIN_PANEL', null, {
        reason: 'Admin account disabled',
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }, req.ip, req.get('User-Agent'), 'HIGH', false);
      
      return res.status(401).json({ message: 'Account has been deactivated' });
    }

    // Verify password
    const isMatch = await adminUser.comparePassword(password);
    if (!isMatch) {
      await logAdminActivity(adminUser._id, 'FAILED_LOGIN', 'ADMIN_PANEL', null, {
        reason: 'Invalid password',
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }, req.ip, req.get('User-Agent'), 'HIGH', false);
      
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login
    adminUser.lastLogin = new Date();
    await adminUser.save();

    const token = jwt.sign(
      { userId: adminUser._id, role: adminUser.role, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    await logAdminActivity(adminUser._id, 'LOGIN', 'ADMIN_PANEL', null, {
      loginMethod: 'ADMIN_LOGIN'
    }, req.ip, req.get('User-Agent'), 'HIGH', true);

    return res.json({
      message: 'Admin login successful',
      token,
      user: adminUser.getPublicProfile()
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get dashboard statistics (comprehensive)
router.get('/dashboard-stats', adminAuth, async (req, res) => {
  try {
    // 1. KPI Stats
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'completed', paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$price' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // 2. Bookings Over Time (Last 12 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1);

    const bookingsOverTime = await Booking.aggregate([
      { $match: { createdAt: { $gte: lastYear } } },
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedBookings = bookingsOverTime.map(item => ({
      month: months[item._id.month - 1],
      bookings: item.count
    }));

    // 3. Revenue Over Time
    const revenueOverTime = await Booking.aggregate([
      { $match: { status: 'completed', paymentStatus: 'paid', createdAt: { $gte: lastYear } } },
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        revenue: { $sum: '$price' }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedRevenue = revenueOverTime.map(item => ({
      month: months[item._id.month - 1],
      revenue: item.revenue,
      target: Math.round(item.revenue * 1.2) // Mock target for visual
    }));

    // 4. User Growth
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: lastYear } } },
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedUserGrowth = userGrowth.map(item => ({
      month: months[item._id.month - 1],
      users: item.count
    }));

    // 5. Booking Status Distribution
    const statusPie = [
      { name: 'Completed', value: completedBookings, color: '#10B981' },
      { name: 'Pending', value: pendingBookings, color: '#F59E0B' },
      { name: 'Cancelled', value: cancelledBookings, color: '#EF4444' }
    ];

    // 6. Top Subjects
    const topSubjects = await Booking.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const formattedSubjects = topSubjects.map(item => ({
      subject: item._id,
      count: item.count
    }));

    // Recent data
    const recentBookings = await Booking.find()
      .populate('student', 'name')
      .populate('teacher', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalBookings,
        totalRevenue,
        pendingBookings,
        completedBookings,
        cancelledBookings
      },
      charts: {
        bookings: formattedBookings,
        revenue: formattedRevenue,
        userGrowth: formattedUserGrowth,
        statusPie,
        topSubjects: formattedSubjects
      },
      recentBookings,
      recentUsers
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users with pagination and enhanced filtering
router.get('/users', adminAuth, checkPermission('users', 'read'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '', status = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) {
      query.role = role;
    }
    if (status === 'blocked') {
      query.isBlocked = true;
    } else if (status === 'verified') {
      query.isVerified = true;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const users = await User.find(query)
      .select('-password')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    // Log user listing access
    await logAdminActivity(req.user._id, 'VIEW_USERS', 'USER_LIST', null, {
      query: { search, role, status, page, limit }
    }, req.ip, req.get('User-Agent'), 'LOW', true);

    res.json({
      users,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats/users', adminAuth, checkPermission('users', 'read'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    
    res.json({
      totalUsers,
      totalStudents,
      totalTeachers,
      totalAdmins
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings with pagination and filtering
router.get('/bookings', adminAuth, checkPermission('bookings', 'read'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = {};
    if (search) {
      query.subject = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const bookings = await Booking.find(query)
      .populate('student', 'name email')
      .populate('teacher', 'name email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking statistics
router.get('/stats/bookings', adminAuth, checkPermission('bookings', 'read'), async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      totalBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Block user
router.post('/block-user/:userId', adminAuth, checkPermission('users', 'block'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { isBlocked: true },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    await logAdminActivity(req.user._id, 'BLOCK_USER', 'USER', userId, { reason }, req.ip, req.get('User-Agent'), 'HIGH', true);

    res.json({ message: 'User blocked successfully', user });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unblock user
router.post('/unblock-user/:userId', adminAuth, checkPermission('users', 'block'), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isBlocked: false },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    await logAdminActivity(req.user._id, 'UNBLOCK_USER', 'USER', userId, {}, req.ip, req.get('User-Agent'), 'MEDIUM', true);

    res.json({ message: 'User unblocked successfully', user });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role
router.put('/users/:userId/role', adminAuth, checkPermission('users', 'changeRole'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    await logAdminActivity(req.user._id, 'UPDATE_ROLE', 'USER', userId, { role }, req.ip, req.get('User-Agent'), 'HIGH', true);

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:userId', adminAuth, checkPermission('users', 'delete'), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await logAdminActivity(req.user._id, 'DELETE_USER', 'USER', userId, { name: user.name, email: user.email }, req.ip, req.get('User-Agent'), 'CRITICAL', true);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get system health
router.get('/system/health', adminAuth, async (req, res) => {
  try {
    const uptime = Math.floor(process.uptime());
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    
    res.json({
      serverStatus: 'online',
      databaseStatus: 'online',
      uptime: `${days} days, ${hours} hours`,
      memoryUsage: {
        used: (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2) + ' MB'
      }
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
