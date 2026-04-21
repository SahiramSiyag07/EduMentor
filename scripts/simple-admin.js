const mongoose = require('mongoose');
const User = require('../server/models/User');
const bcrypt = require('bcryptjs');

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete existing admin if any
    await User.deleteOne({ email: 'admin@mentorship.com' });

    // Hash password manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123456', salt);

    // Create admin user
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@mentorship.com',
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });

    await admin.save();
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@mentorship.com');
    console.log('🔑 Password: admin123456');
    console.log('👤 Role: admin');

    // Verify creation
    const createdAdmin = await User.findOne({ email: 'admin@mentorship.com' });
    console.log('✅ Verification: Admin found in database');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

createAdmin();
