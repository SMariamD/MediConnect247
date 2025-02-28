const mongoose = require('mongoose');
require('dotenv').config({ path: './patient-service/.env' });

const dbUri = process.env.MONGODB_URI;

if (!dbUri) {
  console.error('MongoDB URI not found in environment variables');
  process.exit(1);
}

async function dropCollection() {
  try {
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(dbUri);
    console.log('Connected to MongoDB');

    console.log('Dropping patients collection...');
    const result = await conn.connection.db.dropCollection('patients');
    
    if (result) {
      console.log('Successfully dropped patients collection');
    } else {
      console.log('Failed to drop patients collection');
    }
  } catch (error) {
    if (error.code === 26) {
      console.log('Collection does not exist, nothing to drop');
    } else {
      console.error('Error dropping collection:', error.message);
    }
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

dropCollection();
