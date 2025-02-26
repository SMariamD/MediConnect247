const express = require("express");
const { registerUser, loginUser } = require("../controllers/auth.controller");

const router = express.Router();

// Registration and login endpoints
router.post("/register", registerUser); // Admin only registration
router.post("/login", loginUser); // Public login

module.exports = router;
