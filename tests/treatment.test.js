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
let patientApp;
let authToken;
let patientId;

beforeAll(async () => {
  // Use MongoDB memory server for isolated testing
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  
  // Import the apps after setting up the environment
  app = require('../treatment-service/src/server');
  authApp = require('../auth-service/src/server');
  patientApp = require('../patient-service/src/server');
  
  // Create a test user and get auth token
  await request(authApp)
    .post('/api/auth/register')
    .send({
      username: 'testtreatmentdoctor',
      password: 'Test@123',
      email: 'doctor@example.com',
      role: 'doctor',
      fullName: 'Test Doctor',
      department: 'Medicine'
    });
  
  const loginRes = await request(authApp)
    .post('/api/auth/login')
    .send({
      username: 'testtreatmentdoctor',
      password: 'Test@123'
    });
  
  authToken = loginRes.body.token;
  
  // Create a test patient
  const patientRes = await request(patientApp)
    .post('/api/patients')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      firstName: 'Test',
      lastName: 'Patient',
      dob: '1985-05-15',
      gender: 'female',
      contactNumber: '9876543210',
      email: 'patient@example.com'
    });
  
  patientId = patientRes.body.patientId;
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

describe('Treatment Service', () => {
  let treatmentId;
  
  // Test create treatment
  test('should create a new treatment', async () => {
    const res = await request(app)
      .post('/api/treatments')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        patientId: patientId,
        diagnosis: 'Common Cold',
        treatment: 'Rest and fluids',
        notes: 'Patient showing mild symptoms',
        medications: [
          {
            name: 'Paracetamol',
            dosage: '500mg',
            frequency: 'Every 6 hours as needed',
            duration: '3 days'
          }
        ],
        treatmentDate: new Date().toISOString(),
        treatmentType: 'outpatient',
        treatingDoctor: 'Test Doctor'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('treatmentId');
    treatmentId = res.body.treatmentId;
  });

  // Test get treatment by ID
  test('should get treatment by ID', async () => {
    const res = await request(app)
      .get(`/api/treatments/${treatmentId}`)
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('diagnosis', 'Common Cold');
    expect(res.body).toHaveProperty('treatment', 'Rest and fluids');
  });

  // Test update treatment
  test('should update treatment information', async () => {
    const res = await request(app)
      .put(`/api/treatments/${treatmentId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        notes: 'Patient showing improvement',
        status: 'completed'
      });
    
    expect(res.statusCode).toEqual(200);
    
    // Verify the update
    const getRes = await request(app)
      .get(`/api/treatments/${treatmentId}`)
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(getRes.body).toHaveProperty('notes', 'Patient showing improvement');
    expect(getRes.body).toHaveProperty('status', 'completed');
  });

  // Test referral creation
  test('should create a new referral', async () => {
    const res = await request(app)
      .post('/api/referrals')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        patientId: patientId,
        referringDoctor: 'Test Doctor',
        referredToDoctor: 'Specialist Doctor',
        referredToDepartment: 'Cardiology',
        reason: 'Further cardiac evaluation',
        notes: 'Patient has family history of heart disease',
        urgency: 'routine'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('referralId');
  });

  // Test get treatments by patient ID
  test('should get all treatments for a patient', async () => {
    const res = await request(app)
      .get(`/api/treatments/patient/${patientId}`)
      .set('Authorization', `Bearer ${authToken}`);
    
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('patientId', patientId);
  });
});
