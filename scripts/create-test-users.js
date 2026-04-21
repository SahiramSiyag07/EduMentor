const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../server/models/User');

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-mentorship')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

const createTestUsers = async () => {
  try {
    console.log('Creating test users...');
    
    // Create student "lalit"
    const existingStudent = await User.findOne({ email: 'lalit@student.com' });
    if (!existingStudent) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      const student = new User({
        name: 'Lalit Kumar',
        email: 'lalit@student.com',
        password: hashedPassword,
        role: 'student',
        isVerified: true,
        isOnline: Math.random() > 0.5, // Random online status
        phone: '+91-9876543210',
        bio: 'I am a passionate student looking to learn new skills and improve my knowledge.',
        subjects: ['Mathematics', 'Science'],
        grade: '10th',
        school: 'Example School'
      });
      await student.save();
      console.log('✅ Created student: lalit');
    } else {
      console.log('ℹ️ Student lalit already exists');
    }
    
    // Create teacher "lakshya"
    const existingTeacher = await User.findOne({ email: 'lakshya@teacher.com' });
    if (!existingTeacher) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      const teacher = new User({
        name: 'Lakshya Sharma',
        email: 'lakshya@teacher.com',
        password: hashedPassword,
        role: 'teacher',
        isVerified: true,
        isOnline: Math.random() > 0.5, // Random online status
        phone: '+91-9876543211',
        bio: 'Experienced teacher with 5+ years of teaching experience in Mathematics and Science.',
        subjects: ['Mathematics', 'Physics', 'Chemistry'],
        hourlyRate: 500,
        experience: 5,
        education: 'M.Sc. Mathematics',
        availability: ['Weekdays', 'Weekends'],
        languages: ['English', 'Hindi']
      });
      await teacher.save();
      console.log('✅ Created teacher: lakshya');
    } else {
      console.log('ℹ️ Teacher lakshya already exists');
    }
    
    // Update online status randomly for testing
    await User.updateMany(
      { email: { $in: ['lalit@student.com', 'lakshya@teacher.com'] } },
      [{ $set: { isOnline: Math.random() > 0.5, lastSeen: new Date() } }]
    );
    
    console.log('🎉 Test users creation completed!');
    console.log('📊 User Statistics:');
    
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const onlineUsers = await User.countDocuments({ isOnline: true });
    
    console.log(`Total Users: ${totalUsers}`);
    console.log(`Total Students: ${totalStudents}`);
    console.log(`Total Teachers: ${totalTeachers}`);
    console.log(`Online Users: ${onlineUsers}`);
    
    // Check specific users
    const lalit = await User.findOne({ email: 'lalit@student.com' });
    const lakshya = await User.findOne({ email: 'lakshya@teacher.com' });
    
    if (lalit) {
      console.log(`👨‍🎓 Student Lalit: ${lalit.isOnline ? 'Online' : 'Offline'}, Verified: ${lalit.isVerified}`);
    }
    if (lakshya) {
      console.log(`👨‍🏫 Teacher Lakshya: ${lakshya.isOnline ? 'Online' : 'Offline'}, Verified: ${lakshya.isVerified}`);
    }
    
  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    mongoose.disconnect();
  }
};

createTestUsers();
