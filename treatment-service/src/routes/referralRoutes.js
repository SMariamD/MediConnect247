const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { auth, authorize, patientExists } = require('../middlewares/authMiddleware');
const { 
  validateReferralCreate, 
  validateReferralStatusUpdate
} = require('../middlewares/validationMiddleware');

// All routes require authentication

// Create a new referral - only doctors can create referrals
router.post(
  '/',
  auth,
  authorize('doctor', 'admin'),
  validateReferralCreate,
  patientExists,
  referralController.createReferral
);

// Get all referrals for a patient
router.get(
  '/patient/:patientId',
  auth,
  referralController.getPatientReferrals
);

// Get all referrals for a department
router.get(
  '/department/:department',
  auth,
  referralController.getDepartmentReferrals
);

// Get a specific referral by ID
router.get(
  '/:id',
  auth,
  referralController.getReferralById
);

// Update referral status - doctors and specialists can update referral status
router.put(
  '/:id/status',
  auth,
  authorize('doctor', 'admin'),
  validateReferralStatusUpdate,
  referralController.updateReferralStatus
);

// Add results to a referral - lab technicians, doctors, and specialists can add results
router.post(
  '/:id/results',
  auth,
  authorize('doctor', 'lab_technician', 'admin'),
  referralController.addReferralResults
);

module.exports = router;
