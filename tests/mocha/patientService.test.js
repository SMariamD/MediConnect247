// Set test environment before importing modules
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../../patient-service/src/server');
const jwt = require('jsonwebtoken');

describe('Patient Service - API Tests', () => {
  let token;
  let mockPatientID = 'PT-2025-12345';

  beforeEach(() => {
    token = jwt.sign({ userId: 'mockUserId', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  });

  describe('POST /api/patients/register', () => {
    it('should register a new patient successfully', async () => {
      const newPatient = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        gender: 'Male',
        address: {
          street: '123 Main St',
          city: 'City',
          state: 'State',
          zipCode: '12345',
          country: 'Country'
        },
        contactInformation: {
          phone: '1234567890',
          email: 'john.doe@example.com'
        },
        emergencyContacts: [
          {
            name: 'Jane Doe',
            relationship: 'Sister',
            phone: '9876543210'
          }
        ],
        registrationType: 'OPD',
        department: 'Medicine',
        currentComplaint: 'Headache'
      };

      const response = await request(app)
        .post('/api/patients/register')
        .set('Authorization', `Bearer ${token}`)
        .send(newPatient);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Patient registered successfully');
      expect(response.body.patient).toHaveProperty('patientID');
      expect(response.body.patient.firstName).toBe('John');
      expect(response.body.patient.lastName).toBe('Doe');
    });
  });

  describe('GET /api/patients/:patientID', () => {
    it('should retrieve patient details successfully', async () => {
      const response = await request(app)
        .get(`/api/patients/${mockPatientID}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.patient).toHaveProperty('patientID', mockPatientID);
    });
  });

  describe('PUT /api/patients/:patientID', () => {
    it('should update patient information successfully', async () => {
      const updatedPatient = {
        currentComplaint: 'Fever'
      };

      const response = await request(app)
        .put(`/api/patients/${mockPatientID}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updatedPatient);

      expect(response.status).toBe(200);
      expect(response.body.patient.currentComplaint).toBe('Fever');
    });
  });

  describe('DELETE /api/patients/:patientID', () => {
    it('should delete a patient record successfully', async () => {
      const response = await request(app)
        .delete(`/api/patients/${mockPatientID}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Patient record deleted successfully');
    });
  });
});
