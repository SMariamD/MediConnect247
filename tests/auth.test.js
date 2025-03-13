const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Set environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';

// Increase the timeout for all tests
jest.setTimeout(30000);

let mongoServer;
let app;

beforeAll(async () => {
  // Use MongoDB memory server for isolated testing
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  
  // Import the app after setting up the environment
  app = require('../auth-service/src/server');
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Authentication Service', () => {
  // Test user registration
  test('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'Test@123',
        email: 'test@example.com',
        role: 'doctor',
        firstName: 'Test',
        lastName: 'User'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toEqual('User registered successfully');
  });

  // Test user login
  test('should login user and return token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'Test@123'
      });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  // Test invalid login
  test('should not login with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'wrongpassword'
      });
    
    expect(res.statusCode).toEqual(401);
  });

  // Test token verification
  test('should verify valid token', async () => {
    // First login to get a token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'Test@123'
      });
    
    const token = loginRes.body.token;
    
    // Then verify the token
    const verifyRes = await request(app)
      .get('/api/auth/verify')
      .set('Authorization', `Bearer ${token}`);
    
    expect(verifyRes.statusCode).toEqual(200);
    expect(verifyRes.body).toHaveProperty('user');
    expect(verifyRes.body).toHaveProperty('valid');
    expect(verifyRes.body.valid).toEqual(true);
    // Note: The user in response doesn't have username, it has userId, role, and department
    expect(verifyRes.body.user).toHaveProperty('userId');
    expect(verifyRes.body.user).toHaveProperty('role');
  });
});
