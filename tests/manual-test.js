/**
 * Manual test script for MediConnect API
 * 
 * This script will:
 * 1. Start all three services
 * 2. Register a user
 * 3. Login with the user
 * 4. Register a patient
 * 5. Create a treatment
 * 6. Create a referral
 * 7. Retrieve a patient's treatments
 */

require('dotenv').config({ path: './auth-service/.env' });
const axios = require('axios');

// Service URLs
const AUTH_SERVICE = 'http://localhost:3001';
const PATIENT_SERVICE = 'http://localhost:3002';
const TREATMENT_SERVICE = 'http://localhost:3003';

// Test user
const testUser = {
  username: 'testclerk',
  password: 'Test@123',
  email: 'testclerk@example.com',
  role: 'registration_clerk',
  fullName: 'Test Clerk',
  department: 'Administration'
};

// Doctor test user for treatments and referrals
const testDoctor = {
  username: 'testdoctor',
  password: 'Test@123',
  email: 'testdoctor@example.com',
  role: 'doctor',
  fullName: 'Test Doctor',
  department: 'Medicine'
};

// Test patient
const testPatient = {
  firstName: 'John',
  lastName: 'Doe',
  dateOfBirth: '1990-01-01',
  gender: 'Male',
  address: {
    street: '123 Main St',
    city: 'Anytown',
    state: 'Anystate',
    zipCode: '12345',
    country: 'USA'
  },
  contactInformation: {
    phone: '1234567890',
    email: 'john.doe@example.com'
  },
  emergencyContacts: [
    {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '0987654321'
    }
  ],
  registrationType: 'OPD',
  department: 'General',
  currentComplaint: 'Fever and headache for 2 days'
};

// Test treatment function
const createTestTreatment = (patientId) => {
  return {
    patientId: patientId,
    treatmentId: `TR-${Date.now().toString().slice(-6)}`,
    diagnosis: {
      primary: 'Common Cold',
      secondary: ['Mild Dehydration']
    },
    treatmentPlan: 'Rest, fluids, and paracetamol for fever',
    department: 'Medicine'
  };
};

// Test referral
const createTestReferral = (patientId) => {
  return {
    patientId: patientId,
    referralId: `RF-${Date.now().toString().slice(-6)}`,
    referringDepartment: 'Medicine',
    toService: 'Radiology',
    toDepartment: 'Cardiology',
    reasonForReferral: 'Further evaluation of cardiac symptoms',
    clinicalInformation: 'Patient presented with fever and chest discomfort. Initial assessment suggests possible underlying cardiac issue.',
    urgency: 'Routine'
  };
};

// Sleep function for waiting between operations
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Color console outputs
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m'
};

// Log with color
const log = (message, color = colors.reset) => {
  console.log(`${color}${message}${colors.reset}`);
};

// Function to check if services are running
async function checkServicesRunning() {
  try {
    // Check if services are running
    log('Checking if services are running...', colors.blue);
    await Promise.all([
      axios.get(`${AUTH_SERVICE}/health`),
      axios.get(`${PATIENT_SERVICE}/health`),
      axios.get(`${TREATMENT_SERVICE}/health`)
    ]);
    log('All services are running!', colors.green);
    return true;
  } catch (error) {
    log('One or more services are not running!', colors.red);
    log(`Error details: ${error.message}`, colors.red);
    return false;
  }
}

// Main test function
const runTests = async () => {
  let authToken, patientId, treatmentId, referralId;

  try {
    // Check if services are running
    if (!await checkServicesRunning()) {
      throw new Error('One or more services are not running');
    }

    // Register user
    log('\nStep 1: Registering test user...', colors.blue);
    await axios.post(`${AUTH_SERVICE}/api/auth/register`, testUser)
      .then(response => {
        log(`User registered: ${JSON.stringify(response.data)}`, colors.green);
      })
      .catch(error => {
        // If user already exists, that's fine
        if (error.response && error.response.status === 400 && 
            error.response.data && 
            error.response.data.message && 
            error.response.data.message.includes('already exists')) {
          log('User already exists, proceeding to login', colors.yellow);
        } else {
          throw error;
        }
      });

    // Login
    log('\nStep 2: Logging in...', colors.blue);
    const loginResponse = await axios.post(`${AUTH_SERVICE}/api/auth/login`, {
      username: testUser.username,
      password: testUser.password
    });
    authToken = loginResponse.data.token;
    log(`Login successful! Token: ${authToken.substring(0, 15)}...`, colors.green);

    // Register patient
    log('\nStep 3: Registering patient...', colors.blue);
    const patientResponse = await axios.post(
      `${PATIENT_SERVICE}/api/patients/register`,
      testPatient,
      { headers: { 'Authorization': `Bearer ${authToken}` } }
    );
    patientId = patientResponse.data.patient.patientID;
    log(`Patient registered with ID: ${patientId}`, colors.green);

    // Retrieve patient
    log('\nStep 4: Retrieving patient...', colors.blue);
    const retrievePatientResponse = await axios.get(
      `${PATIENT_SERVICE}/api/patients/${patientId}`,
      { headers: { 'Authorization': `Bearer ${authToken}` } }
    );
    log(`Retrieved patient: ${retrievePatientResponse.data.firstName} ${retrievePatientResponse.data.lastName}`, colors.green);

    // Login as doctor for treatment and referral operations
    log('\nStep 5: Switching to doctor account...', colors.blue);
    // Register doctor if not exists
    try {
      await axios.post(`${AUTH_SERVICE}/api/auth/register`, testDoctor);
      log('Doctor account registered', colors.green);
    } catch (error) {
      if (error.response && error.response.status === 400 && 
          error.response.data && 
          error.response.data.message && 
          error.response.data.message.includes('already exists')) {
        log('Doctor account already exists', colors.yellow);
      } else {
        throw error;
      }
    }
    
    // Login as doctor
    const doctorLoginResponse = await axios.post(`${AUTH_SERVICE}/api/auth/login`, {
      username: testDoctor.username,
      password: testDoctor.password
    });
    const doctorToken = doctorLoginResponse.data.token;
    log('Logged in as doctor', colors.green);

    // Create treatment
    log('\nStep 6: Creating treatment...', colors.blue);
    const treatmentResponse = await axios.post(
      `${TREATMENT_SERVICE}/api/treatments`,
      createTestTreatment(patientId),
      { headers: { 'Authorization': `Bearer ${doctorToken}` } }
    );
    treatmentId = treatmentResponse.data.treatmentId;
    log(`Treatment created with ID: ${treatmentId}`, colors.green);

    // Create referral
    log('\nStep 7: Creating referral...', colors.blue);
    const referralResponse = await axios.post(
      `${TREATMENT_SERVICE}/api/referrals`,
      createTestReferral(patientId),
      { headers: { 'Authorization': `Bearer ${doctorToken}` } }
    );
    referralId = referralResponse.data.referralId;
    log(`Referral created with ID: ${referralId}`, colors.green);

    // Get patient's treatments
    log('\nStep 8: Retrieving patient\'s treatments...', colors.blue);
    const treatmentsResponse = await axios.get(
      `${TREATMENT_SERVICE}/api/treatments/patient/${patientId}`,
      { headers: { 'Authorization': `Bearer ${doctorToken}` } }
    );
    log(`Retrieved ${treatmentsResponse.data.length} treatments for patient`, colors.green);
    
    log('\nAll tests completed successfully! ✅', colors.green);
  } catch (error) {
    log('\nTest failed! ❌', colors.red);
    if (error.response) {
      log(`Error response: ${JSON.stringify(error.response.data)}`, colors.red);
    } else {
      log(`Error: ${error.message}`, colors.red);
    }
  }
};

// Run the tests
log('Starting MediConnect API tests...', colors.blue);
runTests();
