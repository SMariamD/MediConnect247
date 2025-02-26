const express = require('express');
const router = express.Router();
const {
  registerPatient,
  getPatientDetails,
  listAllPatients,
  updatePatientDetails,
  handleReferralNotification,
  handleReferralStatusUpdate
} = require('../controllers/patient.controller');
const { authenticateUser, authorizeRole } = require('../middleware/auth');

// Register a new patient (only for registration clerks)
router.post(
  '/register',
  authenticateUser,
  authorizeRole('Clerk'),
  registerPatient
);

// View patient details (accessible by doctors, nurses, and paramedics)
router.get(
  '/:id/details',
  authenticateUser,
  authorizeRole('Doctor', 'Nurse', 'Paramedic'),
  getPatientDetails
);

// Update patient details (additional diseases and referral details)
router.put(
  '/:id/update',
  authenticateUser,
  authorizeRole('Doctor', 'Nurse', 'Paramedic'),
  updatePatientDetails
);

// List all patients (only for registration clerks or admins)
router.get(
  '/all',
  authenticateUser,
  authorizeRole('Clerk', 'Admin'),
  listAllPatients
);

// Internal routes for service-to-service communication
router.post(
  '/notify-referral',
  authenticateUser,
  handleReferralNotification
);

router.post(
  '/notify-referral-status',
  authenticateUser,
  handleReferralStatusUpdate
);

module.exports = router;

/**
 * @swagger
 * /patients/register:
 *   post:
 *     summary: Register a new patient
 *     description: Only accessible by 'Clerk' role
 *     tags:
 *       - Patient
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *               contact:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *               healthComplaints:
 *                 type: string
 *     responses:
 *       201:
 *         description: Patient registered successfully
 *       403:
 *         description: Forbidden access, only 'Clerk' role is allowed
 */

/**
 * @swagger
 * /patients/{id}/details:
 *   get:
 *     summary: Fetch patient details by ID
 *     description: Accessible by Doctor, Nurse, or Paramedic roles
 *     tags:
 *       - Patient
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The patient's unique ID
 *     responses:
 *       200:
 *         description: Patient details fetched successfully
 *       403:
 *         description: Forbidden access, only authorized roles can view patient details
 *       404:
 *         description: Patient not found
 */

/**
 * @swagger
 * /patients/{id}/update:
 *   put:
 *     summary: Update patient details
 *     description: Update additional diseases and referral details. Accessible by Doctor, Nurse, or Paramedic roles
 *     tags:
 *       - Patient
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The patient's unique ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               additionalDiseases:
 *                 type: string
 *               referralDetails:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patient details updated successfully
 *       403:
 *         description: Forbidden access, only authorized roles can update patient details
 *       404:
 *         description: Patient not found
 */

/**
 * @swagger
 * /patients/all:
 *   get:
 *     summary: List all patients
 *     description: Only accessible by Clerk or Admin roles
 *     tags:
 *       - Patient
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional date to filter patients by registration date
 *     responses:
 *       200:
 *         description: List of patients
 *       403:
 *         description: Forbidden access, only 'Clerk' or 'Admin' roles can list all patients
 */