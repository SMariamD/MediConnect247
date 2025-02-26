const express = require("express");
const { registerUser, loginUser } = require("../middleware/auth");

const router = express.Router();

// Registration and login endpoints
router.post("/register", registerUser); // Admin only registration
router.post("/login", loginUser); // Public login

module.exports = router;
