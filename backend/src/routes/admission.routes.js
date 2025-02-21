const express = require('express');
const router = express.Router();
const { admitPatient, getAdmissionDetails } = require('../controllers/admission.controller');
const { authenticateUser, authorizeRole } = require('../middleware/auth');

router.post('/admit', authenticateUser, authorizeRole('Clerk'), admitPatient);

router.get('/:id', authenticateUser, authorizeRole('Nurse', 'Admin'), getAdmissionDetails);

module.exports = router;

/**
 * @swagger
 * /api/admissions/admit:
 *   post:
 *     summary: Admit a patient to a ward
 *     description: This route is accessible only by the Clerk role to admit a patient to a specific ward.
 *     tags: [Admission]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientID:
 *                 type: string
 *                 description: The ID of the patient being admitted
 *                 example: "60d8f6a5b2b0a1f6346e1234"
 *               ward:
 *                 type: string
 *                 description: The ward where the patient will be admitted
 *                 example: "General Medicine"
 *     responses:
 *       201:
 *         description: Patient admitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Patient admitted successfully"
 *                 admission:
 *                   $ref: '#/components/schemas/Admission'
 *       404:
 *         description: Patient not found or invalid patient ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Patient not found. Please register the patient first."
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Error admitting patient"
 */

/**
 * @swagger
 * /api/admissions/{id}:
 *   get:
 *     summary: Get admission details by ID
 *     description: This route is accessible by Nurse and Admin roles to get admission details.
 *     tags: [Admission]
 *     parameters:
 *       - name: id
 *         in: path
 *         description: ID of the admission to fetch
 *         required: true
 *         schema:
 *           type: string
 *           example: "60d8f6a5b2b0a1f6346e5678"
 *     responses:
 *       200:
 *         description: Admission details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Admission details fetched successfully"
 *                 admission:
 *                   $ref: '#/components/schemas/Admission'
 *       404:
 *         description: Admission not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Admission not found"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Error fetching admission details"
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Admission:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: The unique ID of the admission record
 *         patientID:
 *           type: string
 *           description: The ID of the patient
 *           example: "60d8f6a5b2b0a1f6346e1234"
 *         ward:
 *           type: string
 *           description: The ward to which the patient was admitted
 *           example: "General Medicine"
 *         admissionDate:
 *           type: string
 *           format: date-time
 *           description: The date and time when the patient was admitted
 *           example: "2025-02-19T14:00:00Z"
 *         status:
 *           type: string
 *           description: Current status of the admission
 *           enum: ["Admitted", "Pending"]
 *           example: "Admitted"
 */