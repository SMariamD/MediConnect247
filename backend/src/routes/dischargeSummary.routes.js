const express = require('express');
const { generateDischargeSummary } = require('../controllers/dischargeSummary.controller');
const { authenticateUser, authorizeRole } = require("../middleware/auth");

const router = express.Router();

router.post('/discharge-summary',authenticateUser,authorizeRole("Doctor"), generateDischargeSummary);

module.exports = router;

/**
 * @swagger
 * /api/discharge-summary/discharge-summary:
 *   post:
 *     summary: Generate discharge summary for a patient
 *     description: Allows a Doctor to generate a discharge summary for a patient, including diagnosis, treatment, and diagnostic results.
 *     tags: [Discharge Summary]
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
 *               doctorID:
 *                 type: string
 *               diagnosis:
 *                 type: string
 *               treatmentGiven:
 *                 type: string
 *               followUpInstructions:
 *                 type: string
 *     responses:
 *       201:
 *         description: Discharge summary generated successfully
 *       404:
 *         description: Patient or Doctor not found, or Doctor not authorized
 *       500:
 *         description: Error generating discharge summary
 */