const express = require('express');
const { authenticateUser, authorizeRole } = require('../middleware/auth');
const { importDiagnosticResults, getDiagnosticResults } = require('../controllers/diagnosticResults.controller');

const router = express.Router();

// Route to import diagnostic results (Accessible by Doctor and Admin)
router.post(
  '/import-results',
  authenticateUser,
  authorizeRole('Doctor', 'Admin'),  // You can make this more lenient if necessary
  importDiagnosticResults
);

// Route to get diagnostic results for a patient (Accessible by Doctor, Nurse, and Admin)
router.get(
  '/:patientID',
  authenticateUser,
  authorizeRole('Doctor', 'Nurse', 'Admin'),
  getDiagnosticResults
);

module.exports = router;

/**
 * @swagger
 * /api/diagnostic-results/import-results:
 *   post:
 *     summary: Import diagnostic results for a patient
 *     description: Allows Doctor or Admin to import diagnostic results for a patient after a lab test is registered.
 *     tags: [Diagnostic Results]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientID:
 *                 type: string
 *               testName:
 *                 type: string
 *               result:
 *                 type: string
 *     responses:
 *       200:
 *         description: Diagnostic result imported successfully
 *       400:
 *         description: Lab test not registered for this patient
 *       404:
 *         description: Patient not found
 *       500:
 *         description: Error importing diagnostic result
 *
 * /api/diagnostic-results/{patientID}:
 *   get:
 *     summary: Get diagnostic results for a patient
 *     description: Fetch all diagnostic results for a specific patient.
 *     tags: [Diagnostic Results]
 *     parameters:
 *       - in: path
 *         name: patientID
 *         required: true
 *         description: The ID of the patient
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Diagnostic results fetched successfully
 *       404:
 *         description: No diagnostic results found for this patient
 *       500:
 *         description: Error fetching diagnostic results
 */