const express = require('express');
const { recordTreatment, getTreatmentHistory } = require('../controllers/treatment.controller');
const { authenticateUser, authorizeRole } = require("../middleware/auth");

const router = express.Router();

router.post('/record-treatment', authenticateUser, authorizeRole("Doctor","Nurse"), recordTreatment);
router.get('/:patient_id/history', authenticateUser, authorizeRole("Nurse","Doctor", "Admin"), getTreatmentHistory);

module.exports = router;

/**
 * @swagger
 * /treatment/record-treatment:
 *   post:
 *     summary: Record a new treatment for a patient
 *     description: Only Doctor or Nurse can record a treatment for a patient.
 *     tags:
 *       - Treatment
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientID:
 *                 type: string
 *                 description: Patient ID for the treatment
 *               doctorID:
 *                 type: string
 *                 description: Doctor ID who is recording the treatment
 *               diagnosis:
 *                 type: string
 *                 description: The diagnosis made by the doctor
 *               treatmentPlan:
 *                 type: string
 *                 description: The treatment plan prescribed for the patient
 *               progressNotes:
 *                 type: string
 *                 description: Additional notes on the progress of the patient’s treatment
 *               vitalSigns:
 *                 type: object
 *                 properties:
 *                   temperature:
 *                     type: number
 *                   bloodPressure:
 *                     type: string
 *                   pulseRate:
 *                     type: number
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *               medications:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     medicationName:
 *                       type: string
 *                     dosage:
 *                       type: string
 *                     frequency:
 *                       type: string
 *                     startDate:
 *                       type: string
 *                       format: date-time
 *                     endDate:
 *                       type: string
 *                       format: date-time
 *     responses:
 *       201:
 *         description: Treatment recorded successfully
 *       400:
 *         description: Invalid input or missing fields
 *       404:
 *         description: Doctor or Patient not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /treatment/{patient_id}/history:
 *   get:
 *     summary: Get treatment history of a patient
 *     description: Fetch all treatments for a specific patient by their ID.
 *     tags:
 *       - Treatment
 *     parameters:
 *       - name: patient_id
 *         in: path
 *         required: true
 *         description: The ID of the patient whose treatment history is to be fetched
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A list of treatments for the patient
 *       404:
 *         description: No treatment history found or patient not found
 *       500:
 *         description: Internal server error
 */