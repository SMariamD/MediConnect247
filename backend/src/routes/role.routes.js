const express = require("express");
const router = express.Router();
const { assignRole, removeRole, getAllUsers, getAllRoles } = require("../controllers/role.controller");
const { authenticateUser, authorizeRole } = require("../middleware/auth");

// Assign role to user (Only Admin)
router.put("/assign-role", authenticateUser, authorizeRole("Admin"), assignRole);

// Remove role from user (Only Admin)
router.put("/remove-role", authenticateUser, authorizeRole("Admin"), removeRole);

// Get all users and their roles (Only Admin)
router.get("/users", authenticateUser, authorizeRole("Admin"), getAllUsers);

// Get all available roles (Only Admin)
router.get("/roles", authenticateUser, authorizeRole("Admin"), getAllRoles);

module.exports = router;

/**
 * @swagger
 * /roles/assign-role:
 *   put:
 *     summary: Assign a role to a user
 *     description: Only accessible by Admin to assign a role to a user
 *     tags:
 *       - Role
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [Admin, Doctor, Nurse, Clerk, Paramedic]
 *     responses:
 *       200:
 *         description: Role assigned successfully
 *       400:
 *         description: Invalid role or missing fields
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /roles/remove-role:
 *   put:
 *     summary: Remove a role from a user
 *     description: Only accessible by Admin to remove a user's role (reset to Clerk)
 *     tags:
 *       - Role
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Role removed and reset to 'Clerk'
 *       403:
 *         description: Cannot remove Admin role
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /roles/users:
 *   get:
 *     summary: Get all users and their roles
 *     description: Only accessible by Admin to view all users and their roles
 *     tags:
 *       - Role
 *     responses:
 *       200:
 *         description: List of users and their roles
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /roles/roles:
 *   get:
 *     summary: Get all available roles
 *     description: Only accessible by Admin to view all available roles
 *     tags:
 *       - Role
 *     responses:
 *       200:
 *         description: List of all available roles
 *       500:
 *         description: Internal server error
 */