const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

require('dotenv').config();

async function createStaticAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Delete any existing admin users
    await User.deleteMany({ role: 'admin' });
    console.log('🗑️  Cleaned existing admin users');

    // Hash the password "admin123"
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    console.log('🔐 Password hashed successfully');

    // Create static admin user
    const admin = new User({
      name: 'Administrator',
      email: 'admin@system.com',
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
      isOnline: false,
      lastSeen: new Date()
    });

    await admin.save();
    console.log('✅ Static admin user created successfully!');

    // Verify the admin was created
    const createdAdmin = await User.findOne({ email: 'admin@system.com' });
    if (createdAdmin) {
      console.log('✅ Admin user verified in database');
      console.log('📧 Email: admin@system.com');
      console.log('🔑 Password: admin123');
      console.log('👤 Name: Administrator');
      console.log('🎭 Role: admin');
      console.log('✅ Verified: true');
      console.log('🆔 User ID:', createdAdmin._id);

      // Test the password
      const isMatch = await createdAdmin.comparePassword('admin123');
      console.log('🔍 Password Test:', isMatch ? '✅ PASS' : '❌ FAIL');

    } else {
      console.log('❌ Admin user not found after creation');
    }

    // Show all users for debugging
    const allUsers = await User.find({});
    console.log('\n📊 All users in database:');
    allUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

createStaticAdmin();
