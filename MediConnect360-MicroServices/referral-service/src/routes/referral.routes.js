const express = require("express");
const router = express.Router();
const {
  createReferral,
  viewReferralDetails,
  updateReferralStatus,
  listPatientReferrals,
} = require("../controllers/referral.controller");
const { authenticateUser, authorizeRole } = require("../middleware/auth");

// Create a Referral (Doctors only)
router.post("/create-referral", authenticateUser, authorizeRole("Doctor"), createReferral);

// View Referral Details (Doctors & Nurses)
router.get("/:id/details", authenticateUser, authorizeRole("Doctor", "Nurse"), viewReferralDetails);

// Update Referral Status (Doctors & Nurses)
router.put("/:id/status", authenticateUser, authorizeRole("Doctor", "Nurse"), updateReferralStatus);

// List All Referrals for a Patient (Doctors & Nurses)
router.get("/patient/:patientID", authenticateUser, authorizeRole("Doctor", "Nurse"), listPatientReferrals);

module.exports = router;

/**
 * @swagger
 * /referrals/create-referral:
 *   post:
 *     summary: Create a new referral for a patient
 *     description: Only accessible by Doctors
 *     tags:
 *       - Referral
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientID:
 *                 type: string
 *               services:
 *                 type: array
 *                 items:
 *                   type: string
 *               referredFrom:
 *                 type: string
 *                 enum: [OPD, A&E, Ward]
 *               referredTo:
 *                 type: string
 *                 enum: [Radiology, Pathology, Physiotherapy, Blood Bank, Operation Theatres]
 *     responses:
 *       201:
 *         description: Referral created successfully
 *       400:
 *         description: Missing required fields or invalid service IDs
 *       404:
 *         description: Patient not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /referrals/{id}/details:
 *   get:
 *     summary: View details of a specific referral
 *     description: Accessible by Doctors and Nurses
 *     tags:
 *       - Referral
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Referral ID
 *     responses:
 *       200:
 *         description: Referral details fetched successfully
 *       404:
 *         description: Referral not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /referrals/{id}/status:
 *   put:
 *     summary: Update the status of a referral
 *     description: Accessible by Doctors and Nurses
 *     tags:
 *       - Referral
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Referral ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Pending, In Progress, Completed]
 *     responses:
 *       200:
 *         description: Referral status updated successfully
 *       400:
 *         description: Invalid status value
 *       404:
 *         description: Referral not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /referrals/patient/{patientID}:
 *   get:
 *     summary: List all referrals for a specific patient
 *     description: Accessible by Doctors and Nurses
 *     tags:
 *       - Referral
 *     parameters:
 *       - in: path
 *         name: patientID
 *         required: true
 *         schema:
 *           type: string
 *         description: Patient ID
 *     responses:
 *       200:
 *         description: List of referrals for the patient
 *       404:
 *         description: No referrals found for this patient
 *       500:
 *         description: Internal server error
 */