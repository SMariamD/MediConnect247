const express = require("express");
const { getUsers, getUserProfile, registerUser, loginUser } = require("../../user-service/src/controllers/user.controller");
const router = express.Router();

// Register user (Admin only for non-admin users, Admin can register without department)
router.post("/register", registerUser);

// Login user (Public)
router.post("/login", loginUser);

// Get user profile (auth required)
router.get("/profile", getUserProfile);

// Get all users (Admin only)
router.get("/", getUsers);

module.exports = router;
