const mongoose = require('mongoose');
const User = require('../server/models/User');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const testLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Test admin login
    console.log('\n🔑 Testing admin login...');
    
    const adminUser = await User.findOne({ email: 'admin@mentorship.com' });
    
    if (!adminUser) {
      console.log('❌ Admin user not found. Please run: node check-admin.js');
      return;
    }

    // Test password
    const isMatch = await adminUser.comparePassword('admin123456');
    
    if (isMatch) {
      console.log('✅ Login credentials are correct');
      console.log('   Email: admin@mentorship.com');
      console.log('   Password: admin123456');
      console.log('   Role: admin');
      console.log('   User ID:', adminUser._id);
    } else {
      console.log('❌ Password is incorrect');
      console.log('🔧 Recreating admin user...');
      
      // Delete and recreate admin
      await User.deleteOne({ email: 'admin@mentorship.com' });
      
      const admin = new User({
        name: 'System Administrator',
        email: 'admin@mentorship.com',
        password: 'admin123456',
        role: 'admin',
        isVerified: true
      });

      await admin.save();
      console.log('✅ Admin user recreated successfully!');
    }

    // Check environment variables
    console.log('\n🔧 Environment variables:');
    console.log('   MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Not set');
    console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Not set');
    console.log('   JWT_EXPIRE:', process.env.JWT_EXPIRE || '7d');
    console.log('   PORT:', process.env.PORT || 5000);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

testLogin();
