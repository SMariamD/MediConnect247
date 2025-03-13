// Set test environment before importing modules
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// Connect to the database before all tests
before(async function() {
  this.timeout(30000); // Increase timeout for DB setup
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  // Close existing connections if there are any
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  
  // Connect to the in-memory database
  // Set up mongoose options with very high timeouts for testing
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 60000, // 1 minute
    socketTimeoutMS: 90000, // 1.5 minutes
    connectTimeoutMS: 60000, // 1 minute
  });
  console.log('Connected to the in-memory database');
});

// Clean up after tests are complete
after(async function() {
  this.timeout(30000); // Increase timeout for cleanup
  try {
    // Only disconnect if we're connected
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
    console.log('Closed the database connection');
  } catch (err) {
    console.error('Error during cleanup:', err);
  }
});

module.exports = { mongoose };
