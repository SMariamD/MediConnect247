const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patient.controller');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Patient CRUD operations
router.post('/', patientController.createPatient);
router.get('/:id', patientController.getPatientById);
router.get('/user/:userId', patientController.getPatientByUserId);
router.put('/:id', patientController.updatePatient);
router.delete('/:id', patientController.deletePatient);

// Medical history
router.post('/:id/medical-history', patientController.addMedicalHistory);

// Insurance information
router.put('/:id/insurance', patientController.updateInsurance);

module.exports = router;
