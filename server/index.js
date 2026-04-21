const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const User = require('./models/User'); // Add User model import

const path = require('path');

dotenv.config({ path: __dirname + '/../.env' });

const app = express();
const server = http.createServer(app);

const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Set io in app instance for use in routes
app.set('io', io);

const PORT = process.env.PORT || 5000;

app.use(helmet({
  contentSecurityPolicy: false, // Disable default CSP to use custom one or let it be more permissive
}));

app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from client build
app.use(express.static(path.join(__dirname, '../client/build')));

// Serve uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const teacherRoutes = require('./routes/teachers');
const bookingRoutes = require('./routes/bookings');
const chatRoutes = require('./routes/chat');
const meetingRoutes = require('./routes/meetings');
const adminRoutes = require('./routes/admin');
const { securityHeaders, checkBlockedIPs } = require('./middleware/adminSecurity');

// Apply security middleware
app.use(securityHeaders);
app.use(checkBlockedIPs);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/admin', adminRoutes);

const onlineUsers = new Map();

// Function to broadcast user statistics to admin dashboard
const broadcastUserStats = async () => {
  try {
    const totalUsers = await User.countDocuments();
    const onlineUsersCount = await User.countDocuments({ isOnline: true });
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const blockedUsers = await User.countDocuments({ isBlocked: true });
    
    // Get online users by role
    const onlineStudents = await User.countDocuments({ role: 'student', isOnline: true });
    const onlineTeachers = await User.countDocuments({ role: 'teacher', isOnline: true });
    const onlineAdmins = await User.countDocuments({ role: 'admin', isOnline: true });

    const stats = {
      totalUsers,
      onlineUsers: onlineUsersCount,
      offlineUsers: totalUsers - onlineUsersCount,
      totalStudents,
      totalTeachers,
      totalAdmins,
      verifiedUsers,
      blockedUsers,
      activeStudents: onlineStudents,
      activeTeachers: onlineTeachers,
      activeAdmins: onlineAdmins,
      timestamp: new Date()
    };

    // Broadcast to all admin users
    io.emit('userStatsUpdate', stats);
    
    // Also broadcast online users count for dashboard
    io.emit('onlineUsersUpdate', Array(onlineUsersCount).fill(null));
  } catch (error) {
    console.error('Error broadcasting user stats:', error);
  }
};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle requests for stats updates
  socket.on('requestStatsUpdate', async () => {
    await broadcastUserStats();
  });

  // Handle requests for online users count
  socket.on('getOnlineUsers', async () => {
    try {
      const onlineUsersCount = await User.countDocuments({ isOnline: true });
      socket.emit('onlineUsersUpdate', Array(onlineUsersCount).fill(null)); // Send array with count
    } catch (error) {
      console.error('Error getting online users count:', error);
      socket.emit('onlineUsersUpdate', []);
    }
  });

  socket.on('userOnline', async (userId) => {
    onlineUsers.set(userId, socket.id);
    
    // Update user online status in database
    try {
      await User.findByIdAndUpdate(userId, { 
        isOnline: true, 
        lastSeen: new Date() 
      });
      
      // Broadcast user status change
      socket.broadcast.emit('userStatusChange', { userId, status: 'online' });
      
      // Update admin dashboard statistics
      await broadcastUserStats();
    } catch (error) {
      console.error('Error updating user online status:', error);
    }
  });

  socket.on('sendMessage', (data) => {
    const { recipientId, message } = data;
    const recipientSocket = onlineUsers.get(recipientId);
    
    if (recipientSocket) {
      io.to(recipientSocket).emit('newMessage', message);
    }
  });

  socket.on('typing', (data) => {
    const { recipientId, isTyping } = data;
    const recipientSocket = onlineUsers.get(recipientId);
    
    if (recipientSocket) {
      io.to(recipientSocket).emit('userTyping', { userId: data.userId, isTyping });
    }
  });

  socket.on('joinMeeting', (meetingId) => {
    socket.join(meetingId);
    socket.to(meetingId).emit('userJoinedMeeting', socket.id);
  });

  socket.on('leaveMeeting', (meetingId) => {
    socket.leave(meetingId);
    socket.to(meetingId).emit('userLeftMeeting', socket.id);
  });

  socket.on('meetingSignal', (data) => {
    socket.to(data.meetingId).emit('meetingSignal', {
      signal: data.signal,
      senderId: socket.id
    });
  });

  socket.on('disconnect', async () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        
        // Update user offline status in database
        try {
          await User.findByIdAndUpdate(userId, { 
            isOnline: false, 
            lastSeen: new Date() 
          });
          
          // Broadcast user status change
          socket.broadcast.emit('userStatusChange', { userId, status: 'offline' });
          
          // Update admin dashboard statistics
          await broadcastUserStats();
        } catch (error) {
          console.error('Error updating user offline status:', error);
        }
        break;
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

app.get('/', (req, res) => {
  res.json({ message: 'Student Mentorship System API is running' });
});

// Serve React app for all other routes (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
