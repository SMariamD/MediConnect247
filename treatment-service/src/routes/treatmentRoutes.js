const express = require('express');
const router = express.Router();
const treatmentController = require('../controllers/treatmentController');
const { auth, authorize, patientExists } = require('../middlewares/authMiddleware');
const { 
  validateTreatmentCreate, 
  validateVitalSigns,
  validateMedication,
  validateTreatmentNote
} = require('../middlewares/validationMiddleware');

// All routes require authentication

// Create a new treatment - only doctors can create treatments
router.post(
  '/',
  auth,
  authorize('doctor', 'admin'),
  validateTreatmentCreate,
  patientExists,
  treatmentController.createTreatment
);

// Get all treatments for a patient
router.get(
  '/patient/:patientId',
  auth,
  treatmentController.getPatientTreatments
);

// Get a specific treatment by ID
router.get(
  '/:id',
  auth,
  treatmentController.getTreatmentById
);

// Update treatment status - only doctors can update treatment status
router.put(
  '/:id/status',
  auth,
  authorize('doctor', 'admin'),
  treatmentController.updateTreatmentStatus
);

// Add vital signs to a treatment - nurses and doctors can add vital signs
router.post(
  '/:id/vital-signs',
  auth,
  authorize('doctor', 'nurse', 'admin'),
  validateVitalSigns,
  treatmentController.addVitalSigns
);

// Add medication to a treatment - only doctors can add medications
router.post(
  '/:id/medications',
  auth,
  authorize('doctor', 'admin'),
  validateMedication,
  treatmentController.addMedication
);

// Add treatment note - doctors, nurses, and paramedics can add notes
router.post(
  '/:id/notes',
  auth,
  authorize('doctor', 'nurse', 'paramedic', 'admin'),
  validateTreatmentNote,
  treatmentController.addTreatmentNote
);

module.exports = router;
