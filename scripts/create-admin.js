const mongoose = require('mongoose');
const Admin = require('../server/models/Admin');
require('dotenv').config({ path: __dirname + '/../.env' });

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    const existingAdmin = await Admin.findOne({ email: 'admin@system.com' });
    if (existingAdmin) {
      console.log('Admin already exists:', existingAdmin.email);
      process.exit(0);
    }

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
    console.log('Admin created: admin@system.com / admin123');
    console.log('Role: super_admin');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createAdmin();