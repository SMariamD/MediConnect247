const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const patientController = require('../controllers/patient.controller');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// Validation middleware
const validatePatient = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('contactNumber').trim().notEmpty().withMessage('Contact number is required'),
  body('department').isMongoId().withMessage('Valid department ID is required'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('bloodType').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood type')
];

// Routes
router.post('/', 
  [auth, authorize(['admin', 'staff']), validatePatient],
  patientController.createPatient
);

router.get('/',
  [auth, authorize(['admin', 'doctor', 'nurse', 'staff'])],
  patientController.getAllPatients
);

router.get('/:id',
  [auth, authorize(['admin', 'doctor', 'nurse', 'staff'])],
  patientController.getPatientById
);

router.put('/:id',
  [auth, authorize(['admin', 'staff']), validatePatient],
  patientController.updatePatient
);

router.delete('/:id',
  [auth, authorize(['admin'])],
  patientController.deletePatient
);

router.post('/:id/assign-doctor',
  [
    auth,
    authorize(['admin', 'staff']),
    body('doctorId').isMongoId().withMessage('Valid doctor ID is required')
  ],
  patientController.assignDoctor
);

module.exports = router;
