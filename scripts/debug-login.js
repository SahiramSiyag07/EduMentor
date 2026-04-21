const mongoose = require('mongoose');
const User = require('../server/models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

async function debugLogin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Check if admin exists
    let admin = await User.findOne({ email: 'admin@system.com' });
    
    if (!admin) {
      console.log('❌ Admin not found, creating one...');
      
      // Create admin with plain text password first
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      admin = new User({
        name: 'Administrator',
        email: 'admin@system.com',
        password: hashedPassword,
        role: 'admin',
        isVerified: true
      });
      
      await admin.save();
      console.log('✅ Admin created');
    }

    // 2. Test the comparePassword method
    console.log('\n🔍 Testing password comparison...');
    
    // Test with the actual comparePassword method
    const testResult = await admin.comparePassword('admin123');
    console.log('comparePassword result:', testResult);

    // 3. Manual bcrypt test
    console.log('\n🔍 Manual bcrypt test...');
    const manualTest = await bcrypt.compare('admin123', admin.password);
    console.log('Manual bcrypt result:', manualTest);

    // 4. Show admin details
    console.log('\n📊 Admin details:');
    console.log('Email:', admin.email);
    console.log('Name:', admin.name);
    console.log('Role:', admin.role);
    console.log('Password hash length:', admin.password.length);
    console.log('Password hash starts with:', admin.password.substring(0, 20) + '...');

    // 5. Test different passwords
    const passwords = ['admin123', 'admin', '123', 'password'];
    console.log('\n🔍 Testing multiple passwords:');
    for (const pwd of passwords) {
      const result = await admin.comparePassword(pwd);
      console.log(`"${pwd}": ${result ? '✅' : '❌'}`);
    }

    // 6. Create a simple test user for comparison
    console.log('\n🔍 Creating test user for comparison...');
    await User.deleteOne({ email: 'test@test.com' });
    
    const testSalt = await bcrypt.genSalt(10);
    const testHashedPassword = await bcrypt.hash('test123', testSalt);
    
    const testUser = new User({
      name: 'Test User',
      email: 'test@test.com',
      password: testHashedPassword,
      role: 'student',
      isVerified: true
    });
    
    await testUser.save();
    
    const testResult2 = await testUser.comparePassword('test123');
    console.log('Test user comparePassword result:', testResult2);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

debugLogin();
