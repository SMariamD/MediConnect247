const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../auth-service/src/server');

// Set environment variables for testing
process.env.MONGODB_URI = 'mongodb+srv://fso3000:pbcxv0IS0AXew2W5@cluster0.yqtf5.mongodb.net/?retryWrites=true&w=majority';
process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

// Increase the timeout for all tests
jest.setTimeout(30000);

beforeAll(async () => {
  // MongoDB connection is handled by the server.js file
});

afterAll(async () => {
  await mongoose.disconnect();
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
    expect(verifyRes.body.user.username).toEqual('testuser');
  });
});
