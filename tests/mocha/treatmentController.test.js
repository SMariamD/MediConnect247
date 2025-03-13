// Set test environment before importing modules
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../../treatment-service/src/server');
const chai = require('chai');
const expect = chai.expect;
const { User, Treatment } = require('../../treatment-service/src/models/Treatment');

describe('Treatment Controller', () => {
  let token;

  before(async () => {
    const user = await User.create({
      username: 'doctor1',
      password: 'password',
      role: 'Doctor'
    });
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'doctor1',
        password: 'password',
      });

    token = loginResponse.body.token;
  });

  it('should create a new treatment', async () => {
    const treatmentData = {
      patientId: 'patient123',
      diagnosis: 'Chest Pain',
      treatmentPlan: 'Administer ECG and X-ray',
      startDate: new Date(),
      department: 'Cardiology',
    };

    const res = await request(app)
      .post('/api/treatments')
      .set('Authorization', `Bearer ${token}`)
      .send(treatmentData);

    expect(res.status).to.equal(201);
    expect(res.body.message).to.equal('Treatment created successfully');
    expect(res.body.treatment).to.have.property('treatmentId');
  });

  let treatmentId;

  before(async () => {
    const treatment = await Treatment.create({
      patientId: 'patient123',
      diagnosis: 'Chest Pain',
      treatmentPlan: 'Administer ECG and X-ray',
      startDate: new Date(),
      department: 'Cardiology',
      status: 'Active',
    });

    treatmentId = treatment.treatmentId;
  });

  it('should update treatment status', async () => {
    const res = await request(app)
      .put(`/api/treatments/${treatmentId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' });

    expect(res.status).to.equal(200);
    expect(res.body.message).to.equal('Treatment status updated successfully');
    expect(res.body.treatment.status).to.equal('Completed');
  });

  it('should add vital signs to treatment', async () => {
    const vitalSigns = {
      heartRate: 72,
      bloodPressure: '120/80',
      temperature: 36.5,
    };

    const res = await request(app)
      .post(`/api/treatments/${treatmentId}/vital-signs`)
      .set('Authorization', `Bearer ${token}`)
      .send(vitalSigns);

    expect(res.status).to.equal(200);
    expect(res.body.message).to.equal('Vital signs added successfully');
    expect(res.body.vitalSigns).to.include(vitalSigns);
  });
});
