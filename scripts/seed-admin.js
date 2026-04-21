const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });

const Admin = require('../server/models/Admin');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  await connectDB();

  // Check if admin exists
  const existingAdmin = await Admin.findOne({ email: 'admin@system.com' });
  
  if (existingAdmin) {
    console.log('Admin already exists');
    process.exit(0);
  }

  // Create default admin
  const admin = new Admin({
    name: 'System Administrator',
    email: 'admin@system.com',
    password: 'admin123',
    role: 'super_admin',
    isActive: true,
    permissions: {
      users: true,
      teachers: true,
      bookings: true,
      settings: true,
      reports: true
    }
  });

  await admin.save();
  console.log('Default admin created successfully');
  console.log('Email: admin@system.com');
  console.log('Password: admin123');

  process.exit(0);
};

seedAdmin();