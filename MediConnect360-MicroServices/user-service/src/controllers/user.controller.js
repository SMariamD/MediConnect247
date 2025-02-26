const axios = require("axios");
const User = require("../models/user.model");

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user profile" });
  }
};

// @desc    Register user via auth-service (calling auth-service API)
// @route   POST /api/users/register
// @access  Admin only (Admin can register others without department)
const registerUser = async (req, res) => {
  const { role, email, password, name, department } = req.body;

  // If user is not an Admin, department is required
  if (role !== 'Admin' && !department) {
    console.error("Error during user registration:", error);
    return res.status(400).json({ message: "Department is required for non-admin users" });
  }

  // Admin can skip the department field
  const userData = { role, email, password, name, department: role === 'Admin' ? '' : department };

  try {
    const response = await axios.post(
      `http://auth-service:3001/api/auth/register`, // Ensure the correct port for your auth-service
      userData
    );
    res.status(201).json(response.data);
  } catch (error) {
    console.error("Error registering user:", error); // Added for more detailed error logging
    res.status(500).json({ message: "Error registering user" });
  }
};

// @desc    Login user via auth-service (calling auth-service API)
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const response = await axios.post(
      `http://auth-service:3001/api/auth/login`, // Ensure the correct port for your auth-service
      req.body
    );

    // Check if login is successful and the response contains the token
    if (response.data && response.data.token) {
      return res.status(200).json(response.data); // Send token back to user
    } else {
      return res.status(400).json({ message: "Login failed, no token received" });
    }
  } catch (error) {
    console.error("Error logging in user:", error); // Added for better error tracking
    res.status(500).json({ message: "Error logging in user" });
  }
};

module.exports = { getUsers, getUserProfile, registerUser, loginUser };
