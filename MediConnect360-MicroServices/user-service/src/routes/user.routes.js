const express = require("express");
const { getUsers, getUserProfile, registerUser, loginUser } = require("../controllers/user.controller");
const { authenticateUser, authenticateAdmin } = require("../middleware/auth");

const router = express.Router();

// Register user (Admin only for non-admin users, Admin can register without department)
router.post("/register", authenticateUser, authenticateAdmin, registerUser);

// Login user (Public)
router.post("/login", loginUser);

// Get user profile (auth required)
router.get("/profile", authenticateUser, getUserProfile);

// Get all users (Admin only)
router.get("/", authenticateUser, authenticateAdmin, getUsers);

module.exports = router;
