const mongoose = require('mongoose');
const User = require('../server/models/User');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const checkAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Check if admin user exists
    const adminUser = await User.findOne({ email: 'admin@mentorship.com' });
    
    if (adminUser) {
      console.log('✅ Admin user found:');
      console.log('   Email:', adminUser.email);
      console.log('   Name:', adminUser.name);
      console.log('   Role:', adminUser.role);
      console.log('   Verified:', adminUser.isVerified);
      console.log('   Created:', adminUser.createdAt);
      
      // Test password comparison
      const isMatch = await adminUser.comparePassword('admin123456');
      console.log('   Password Test:', isMatch ? '✅ Correct' : '❌ Incorrect');
      
    } else {
      console.log('❌ Admin user not found');
      console.log('🔧 Creating admin user...');
      
      // Create admin user
      const admin = new User({
        name: 'System Administrator',
        email: 'admin@mentorship.com',
        password: 'admin123456',
        role: 'admin',
        isVerified: true
      });

      await admin.save();
      console.log('✅ Admin user created successfully!');
      console.log('   Email: admin@mentorship.com');
      console.log('   Password: admin123456');
      console.log('   Role: admin');
    }

    // Show all users for debugging
    const allUsers = await User.find({});
    console.log('\n📊 All users in database:');
    allUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

checkAdmin();
