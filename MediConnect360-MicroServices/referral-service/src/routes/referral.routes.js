const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referral.controller');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Referral CRUD operations
router.post('/', referralController.createReferral);
router.get('/:id', referralController.getReferralById);
router.get('/patient/:patientId', referralController.getReferralsByPatient);
router.get('/specialist/:specialistId', referralController.getSpecialistReferrals);

// Referral status and updates
router.put('/:id/status', referralController.updateReferralStatus);
router.post('/:id/notes', referralController.addNote);
router.put('/:id/appointment', referralController.updateAppointment);
router.put('/:id/preauth', referralController.updatePreAuth);

module.exports = router;
