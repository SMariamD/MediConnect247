// Set test environment before importing modules
process.env.NODE_ENV = 'test';

const chai = require('chai');
const chaiHttp = require('chai-http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../../auth-service/src/server');
const User = require('../../auth-service/src/models/User');

chai.use(chaiHttp);
const { expect } = chai;

let mongoServer;
before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
});

after(async function() {
  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  } catch (err) {
    console.error('Error in after hook:', err);
  }
});

describe('Auth Service', () => {
  let token;

  it('should register a new user', (done) => {
    chai.request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'Test@123',
        email: 'testuser@example.com',
        fullName: 'Test User',
        role: 'admin',
        department: 'Medicine',
      })
      .end((err, res) => {
        expect(res).to.have.status(201);
        expect(res.body).to.have.property('message').eql('User registered successfully');
        expect(res.body).to.have.property('token');
        expect(res.body.user).to.have.property('id');
        token = res.body.token;
        done();
      });
  });

  it('should login a registered user', (done) => {
    chai.request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'Test@123',
      })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('message').eql('Login successful');
        expect(res.body).to.have.property('token');
        done();
      });
  });

  it('should get the current user when authorized', (done) => {
    chai.request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('username').eql('testuser');
        expect(res.body).to.have.property('fullName').eql('Test User');
        done();
      });
  });

  it('should not get the current user when no token is provided', (done) => {
    chai.request(app)
      .get('/api/auth/me')
      .end((err, res) => {
        expect(res).to.have.status(401);
        expect(res.body).to.have.property('message').eql('No token, authorization denied');
        done();
      });
  });

  it('should verify the token is valid', (done) => {
    chai.request(app)
      .get('/api/auth/verify')
      .set('Authorization', `Bearer ${token}`)
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('valid').eql(true);
        done();
      });
  });

  it('should allow admin to register a user', (done) => {
    chai.request(app)
      .post('/api/auth/admin/register')
      .set('Authorization', `Bearer ${token}`)
      .send({
        username: 'adminuser',
        password: 'Admin@123',
        email: 'adminuser@example.com',
        fullName: 'Admin User',
        role: 'doctor',
        department: 'Surgery',
      })
      .end((err, res) => {
        expect(res).to.have.status(201);
        expect(res.body).to.have.property('message').eql('User registered successfully');
        done();
      });
  });

  it('should not allow non-admin to register a user', (done) => {
    // First register a normal user with doctor role
    chai.request(app)
      .post('/api/auth/register')
      .send({
        username: 'normaluser',
        password: 'Normal@123',
        email: 'normaluser@example.com',
        fullName: 'Normal User',
        role: 'doctor',  // Intentionally non-admin role
        department: 'Surgery',
      })
      .end((err, res) => {
        // Expect this registration to succeed
        expect(res).to.have.status(201);
        expect(res.body).to.have.property('token');
        
        // Then try to use this non-admin user to register another user via admin endpoint
        chai.request(app)
          .post('/api/auth/admin/register')
          .set('Authorization', `Bearer ${res.body.token}`)
          .send({
            username: 'adminuser2',
            password: 'Admin@123',
            email: 'adminuser2@example.com',
            fullName: 'Admin User 2',
            role: 'doctor',
            department: 'Surgery',
          })
          .end((err, res) => {
            // This should fail with 401 since the token is from a non-admin user
            expect(res).to.have.status(401);
            expect(res.body).to.have.property('message');
            done();
          });
      });
  });
});
