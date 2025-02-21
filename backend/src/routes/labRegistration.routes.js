const express = require('express');
const { authenticateUser, authorizeRole } = require('../middleware/auth');
const { addLabRegistration, getLabRegistrations, importDiagnosticResults } = require('../controllers/labRegistration.controller');

const router = express.Router();

// Route to add lab registration (Accessible by Doctor and Admin)
router.post(
  '/add',
  authenticateUser,
  authorizeRole('Doctor', 'Admin'),
  addLabRegistration
);

// Route to get lab registrations for a patient (Accessible by Doctor, Nurse, and Admin)
router.get(
  '/:patientID',
  authenticateUser,
  authorizeRole('Doctor', 'Nurse', 'Admin'),
  getLabRegistrations
);

// Route to import diagnostic results (Accessible by Doctor and Admin)
router.post(
  '/import-results',
  authenticateUser,
  authorizeRole('Doctor', 'Admin'),
  importDiagnosticResults
);

module.exports = router;

/**
 * @swagger
 * /api/lab-registration/add:
 *   post:
 *     summary: Add a lab registration for a patient
 *     description: This endpoint is used by a Doctor or Admin to register a lab test for a patient.
 *     tags:
 *       - Lab Registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientID:
 *                 type: string
 *               referralID:
 *                 type: string
 *               testType:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [Pending, Completed]
 *     responses:
 *       201:
 *         description: Lab registration added successfully
 *       400:
 *         description: Error registering lab test
 *       404:
 *         description: Patient or referral not found
 *
 * /api/lab-registration/{patientID}:
 *   get:
 *     summary: Get lab registrations for a specific patient
 *     description: This endpoint fetches all the lab registrations for a patient, including their results.
 *     tags:
 *       - Lab Registration
 *     parameters:
 *       - name: patientID
 *         in: path
 *         description: ID of the patient
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lab registrations fetched successfully
 *       404:
 *         description: No lab registrations found for this patient
 *
 * /api/lab-registration/import-results:
 *   post:
 *     summary: Import diagnostic results for a lab registration
 *     description: This endpoint is used by a Doctor or Admin to import diagnostic results for a lab test.
 *     tags:
 *       - Lab Registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               labRegistrationID:
 *                 type: string
 *               diagnosticResults:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Diagnostic results imported successfully
 *       404:
 *         description: Lab registration not found
 *       500:
 *         description: Error importing diagnostic results
 */