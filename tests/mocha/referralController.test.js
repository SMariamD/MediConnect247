// Set test environment before importing modules
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../../treatment-service/src/server');
const chai = require('chai');
const expect = chai.expect;
const { User, Referral } = require('../../treatment-service/src/models/Referral');

describe('Referral Controller', () => {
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

  it('should create a new referral', async () => {
    const referralData = {
      patientId: 'patient123',
      toService: 'Radiology',
      toDepartment: 'Radiology Department',
      reasonForReferral: 'X-ray needed',
      clinicalInformation: 'Patient complaining of chest pain',
    };

    const res = await request(app)
      .post('/api/referrals')
      .set('Authorization', `Bearer ${token}`)
      .send(referralData);

    expect(res.status).to.equal(201);
    expect(res.body.message).to.equal('Referral created successfully');
    expect(res.body.referral).to.have.property('referralId');
  });

  it('should fetch all referrals for a patient', async () => {
    const res = await request(app)
      .get('/api/referrals/patient123')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
  });

  let referralId;

  before(async () => {
    const referral = await Referral.create({
      patientId: 'patient123',
      toService: 'Radiology',
      toDepartment: 'Radiology Department',
      reasonForReferral: 'X-ray needed',
      clinicalInformation: 'Patient complaining of chest pain',
      status: 'Pending',
      referralDate: new Date(),
    });

    referralId = referral.referralId;
  });

  it('should update referral status', async () => {
    const res = await request(app)
      .put(`/api/referrals/${referralId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Accepted' });

    expect(res.status).to.equal(200);
    expect(res.body.message).to.equal('Referral status updated successfully');
    expect(res.body.referral.status).to.equal('Accepted');
  });
});
