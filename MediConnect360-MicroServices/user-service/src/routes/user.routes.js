const express = require("express");
const { getUsers, getUserProfile, registerUser, loginUser } = require("../controllers/user.controller");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();

// Register user and login user
router.post("/register", registerUser); // Admin only registration
router.post("/login", loginUser);       // Public login

// Get user profile (auth required)
router.get("/profile", authenticateUser, getUserProfile);

// Get all users (Admin only)
router.get("/", authenticateUser, getUsers);

module.exports = router;
