const mongoose = require('mongoose');
const User = require('./server/models/User');

mongoose.connect('mongodb://localhost:27017/student-mentorship')
  .then(async () => {
    console.log('Connected to MongoDB (student-mentorship)');
    const users = await User.find({});
    console.log('All users:');
    users.forEach(user => {
      console.log(`Name: ${user.name}, Email: ${user.email}, Role: ${user.role}, Online: ${user.isOnline}, Verified: ${user.isVerified}`);
    });
    console.log(`\nTotal users: ${users.length}`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  });
