const mongoose = require('mongoose');
require('dotenv').config();

async function checkUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test');
    console.log('Connected to MongoDB');

    // Get all users
    const users = await mongoose.connection.collection('users').find({}).toArray();
    console.log('\nExisting users:');
    users.forEach(user => {
      console.log(`Email: ${user.email}, Role: ${user.role}, Name: ${user.name}`);
    });

    // Get all indexes
    const indexes = await mongoose.connection.collection('users').indexes();
    console.log('\nExisting indexes:');
    console.log(indexes);

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\nConnection closed');
    process.exit(0);
  }
}

checkUsers();
