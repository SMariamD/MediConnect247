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
let authApp;
let authToken;

beforeAll(async () => {
  // Use MongoDB memory server for isolated testing
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  
  // Import the apps after setting up the environment
  app = require('../patient-service/src/server');
  authApp = require('../auth-service/src/server');
  
  // Create a test user and get auth token
  await request(authApp)
    .post('/api/auth/register')
    .send({
      username: 'testpatientuser',
      password: 'Test@123',
      email: 'testpatient@example.com',
      role: 'registration_clerk',
      fullName: 'Test User',
      department: 'Administration'
    });
  
  const loginRes = await request(authApp)
    .post('/api/auth/login')
    .send({
      username: 'testpatientuser',
      password: 'Test@123'
    });
  
  authToken = loginRes.body.token;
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

describe('Patient Registration Service', () => {
  let patientId;
  
  // Test patient registration
  test('should register a new patient', async () => {
    const res = await request(app)
      .post('/api/patients')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        dob: '1990-01-01',
        gender: 'male',
        contactNumber: '1234567890',
        email: 'john.doe@example.com',
        address: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'Anystate',
          zipCode: '12345',
          country: 'USA'
        },
        emergencyContact: {
          name: 'Jane Doe',
          relationship: 'Spouse',
          contactNumber: '0987654321'
        },
        medicalHistory: {
          allergies: ['Penicillin'],
          chronicConditions: ['Hypertension'],
          currentMedications: ['Lisinopril'],
          pastSurgeries: []
        },
        insuranceInfo: {
          provider: 'Health Insurance Co',
          policyNumber: 'POL123456',
          groupNumber: 'GRP789'
        }
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('patientId');
    patientId = res.body.patientId;
  });

  // Test get patient by ID
  test('should get patient by ID', async () => {
    const res = await request(app)
      .get(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('firstName', 'John');
    expect(res.body).toHaveProperty('lastName', 'Doe');
  });

  // Test update patient
  test('should update patient information', async () => {
    const res = await request(app)
      .put(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        contactNumber: '5555555555',
        email: 'john.updated@example.com'
      });
    
    expect(res.statusCode).toEqual(200);
    
    // Verify the update
    const getRes = await request(app)
      .get(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(getRes.body).toHaveProperty('contactNumber', '5555555555');
    expect(getRes.body).toHaveProperty('email', 'john.updated@example.com');
  });

  // Test search patients
  test('should search patients by name', async () => {
    const res = await request(app)
      .get('/api/patients/search?name=John')
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('firstName', 'John');
  });
});
