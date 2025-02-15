const mongoose = require('mongoose');
require('dotenv').config();

async function resetDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test');
    console.log('Connected to MongoDB');

    // Get list of all collections
    const collections = await mongoose.connection.db.collections();

    // Drop each collection and its indexes
    for (let collection of collections) {
      try {
        await collection.dropIndexes();
        console.log(`Dropped indexes for ${collection.collectionName}`);
        await collection.drop();
        console.log(`Dropped collection ${collection.collectionName}`);
      } catch (err) {
        console.log(`Error dropping ${collection.collectionName}:`, err.message);
      }
    }

    console.log('Database reset complete');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('Connection closed');
    process.exit(0);
  }
}

resetDatabase();
