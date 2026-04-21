const mongoose = require('mongoose');
const User = require('../server/models/User');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

async function testAdminLogin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Find the admin user
    const admin = await User.findOne({ email: 'admin@system.com' });
    
    if (!admin) {
      console.log('❌ Admin user not found. Please run: node create-static-admin.js');
      return;
    }

    console.log('✅ Admin user found:');
    console.log('   Email:', admin.email);
    console.log('   Name:', admin.name);
    console.log('   Role:', admin.role);
    console.log('   Verified:', admin.isVerified);

    // Test password comparison
    const testPassword = 'admin123';
    const isMatch = await admin.comparePassword(testPassword);
    
    console.log('\n🔑 Login Test:');
    console.log('   Email: admin@system.com');
    console.log('   Password: admin123');
    console.log('   Result:', isMatch ? '✅ LOGIN SUCCESSFUL' : '❌ LOGIN FAILED');

    if (isMatch) {
      console.log('\n🎉 You can now login with these credentials!');
      console.log('🌐 Go to: http://localhost:3000');
      console.log('📧 Email: admin@system.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log('\n❌ Password verification failed. Recreating admin...');
      
      // Recreate admin with fresh password
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      await User.deleteOne({ email: 'admin@system.com' });
      
      const newAdmin = new User({
        name: 'Administrator',
        email: 'admin@system.com',
        password: hashedPassword,
        role: 'admin',
        isVerified: true
      });
      
      await newAdmin.save();
      console.log('✅ Admin user recreated with fresh password');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

testAdminLogin();
