const express = require('express');
const router = express.Router();
const axios = require('axios');

// Login user (calling auth-service API)
router.post("/login", async (req, res) => {
  try {
    const response = await axios.post(
      `http://auth-service:3001/api/auth/login`,
      req.body
    );
    res.status(200).json(response.data);
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Error logging in user" });
  }
});

// Register user (calling auth-service API)
router.post("/register", async (req, res) => {
  try {
    const response = await axios.post(
      `http://auth-service:3001/api/auth/register`,
      req.body
    );
    res.status(201).json(response.data);
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Error registering user" });
  }
});

module.exports = router;
