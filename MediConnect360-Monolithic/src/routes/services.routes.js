const express = require('express');
const router = express.Router();
const { authenticateUser, authorizeRole } = require('../middleware/auth');
const {
  getServicesByDepartment,
  addService,
  getAllServices
} = require('../controllers/services.controller');

// ✅ Get all services (Available for all authenticated users)
router.get('/', authenticateUser, getAllServices);

// ✅ Get services by department
router.get('/:department', authenticateUser, getServicesByDepartment);

// ✅ Add a new service (Admin/Doctor only)
router.post('/add', authenticateUser, authorizeRole('Admin', 'Doctor'), addService);

module.exports = router;

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Get all services
 *     description: Fetch all services (available to all authenticated users)
 *     tags:
 *       - Service
 *     responses:
 *       200:
 *         description: A list of services
 *       404:
 *         description: No services found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /services/{department}:
 *   get:
 *     summary: Get services by department
 *     description: Fetch services for a specific department
 *     tags:
 *       - Service
 *     parameters:
 *       - name: department
 *         in: path
 *         required: true
 *         description: Department name to filter services
 *         schema:
 *           type: string
 *           enum:
 *             - Medicine
 *             - Surgery
 *             - Orthopedics
 *             - Pediatrics
 *             - ENT
 *             - Ophthalmology
 *             - Gynecology
 *             - Dermatology
 *             - Oncology
 *             - CCU
 *             - ICU
 *             - Radiology
 *             - Pathology
 *             - Physiotherapy
 *             - Blood Bank
 *             - Operation Theatres
 *     responses:
 *       200:
 *         description: A list of services in the specified department
 *       404:
 *         description: No services found for this department
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /services/add:
 *   post:
 *     summary: Add a new service
 *     description: Only Admin or Doctor can add a new service
 *     tags:
 *       - Service
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               department:
 *                 type: string
 *                 enum:
 *                   - Medicine
 *                   - Surgery
 *                   - Orthopedics
 *                   - Pediatrics
 *                   - ENT
 *                   - Ophthalmology
 *                   - Gynecology
 *                   - Dermatology
 *                   - Oncology
 *                   - CCU
 *                   - ICU
 *                   - Radiology
 *                   - Pathology
 *                   - Physiotherapy
 *                   - Blood Bank
 *                   - Operation Theatres
 *               serviceName:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service added successfully
 *       400:
 *         description: Missing or invalid fields
 *       500:
 *         description: Internal server error
 */