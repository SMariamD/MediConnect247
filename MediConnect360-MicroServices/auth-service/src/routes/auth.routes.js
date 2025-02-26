const express = require("express");
const { registerAdmin, login } = require("../controllers/auth.controller");

const router = express.Router();

// Register Admin (Only first time or manually)
router.post("/register-admin", registerAdmin);

// Login Route
router.post("/login", login);

module.exports = router;
