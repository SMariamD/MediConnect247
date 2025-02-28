const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { auth, authorize } = require('../middlewares/authMiddleware');
const { validatePatientRegistration, validatePatientUpdate } = require('../middlewares/validationMiddleware');

// All routes are protected - require authentication

// Patient registration - only registration clerks can register patients
router.post(
  '/register',
  auth,
  authorize('registration_clerk'),
  validatePatientRegistration,
  patientController.registerPatient
);

// Get all patients - accessible by all authenticated users
router.get(
  '/',
  auth,
  patientController.getAllPatients
);

// Get a specific patient by patientId - accessible by all authenticated users
router.get(
  '/:id',
  auth,
  patientController.getPatientById
);

// Update a patient - accessible by doctors, nurses, and registration clerks
router.put(
  '/:id',
  auth,
  authorize('doctor', 'nurse', 'registration_clerk', 'admin'),
  validatePatientUpdate,
  patientController.updatePatient
);

// Add medical history - only doctors can add medical history
router.post(
  '/:id/medical-history',
  auth,
  authorize('doctor', 'admin'),
  patientController.addMedicalHistory
);

// Add allergy - doctors and nurses can add allergies
router.post(
  '/:id/allergies',
  auth,
  authorize('doctor', 'nurse', 'admin'),
  patientController.addAllergy
);

module.exports = router;
