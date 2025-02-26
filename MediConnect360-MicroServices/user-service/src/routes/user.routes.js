const express = require("express");
const { registerUser, getAllUsers } = require("../controllers/user.controller");
const { authenticate, authorizeRole } = require("../middleware/auth");

const router = express.Router();

// Register Users (Only Admin)
router.post("/register", authenticate, authorizeRole("Admin"), registerUser);

// Get All Users (Only Admin)
router.get("/users", authenticate, authorizeRole("Admin"), getAllUsers);

module.exports = router;
