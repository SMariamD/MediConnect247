const express = require("express");
const { registerUser, loginUser } = require("../controllers/user.controller");
const { authenticateUser, authorizeRole } = require("../middleware/auth");

const router = express.Router();

// Public routes - registration and login
router.post("/register", authenticateUser, authorizeRole("Admin"), registerUser);  // Admin only registration route
router.post("/login", loginUser);        // Public login route

// Protected route: User Profile (Authenticated users)
router.get("/profile", authenticateUser, (req, res) => {
  res.json({ message: "User Profile Data", user: req.user });
});

// Admin route: Admin can see all profiles
router.get("/admin", authenticateUser, authorizeRole("Admin"), (req, res) => {
  res.json({ message: "Admin Access Granted" });
});

module.exports = router;

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login a user
 *     description: User login with email and password to get a JWT token.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token and user role
 *       400:
 *         description: Invalid email or password
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     description: Only Admins can register new users. Role-based restrictions are applied.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [Admin, Clerk, Doctor, Nurse, Paramedic]
 *               department:
 *                 type: string
 *                 enum: [Medicine, Surgery, Orthopedics, Pediatrics, ENT, Ophthalmology, Gynecology, Dermatology, Oncology, CCU, ICU]
 *     responses:
 *       201:
 *         description: User registered successfully, returns user data and JWT token
 *       400:
 *         description: Invalid or missing fields
 *       403:
 *         description: Only Admin can register restricted roles
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /users/profile:
 *   get:
 *     summary: Get user profile
 *     description: Get profile data for the authenticated user.
 *     tags:
 *       - User
 *     responses:
 *       200:
 *         description: User profile data retrieved successfully
 *       401:
 *         description: Unauthorized, user must be authenticated
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /users/admin:
 *   get:
 *     summary: Admin access to view all profiles
 *     description: Only Admins can access this route to see all user profiles.
 *     tags:
 *       - User
 *     responses:
 *       200:
 *         description: Admin access granted
 *       401:
 *         description: Unauthorized, user must be authenticated as Admin
 *       500:
 *         description: Server error
 */