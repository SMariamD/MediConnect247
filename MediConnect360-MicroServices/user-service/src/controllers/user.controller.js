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
// @access  Admin only
const registerUser = async (req, res) => {
  try {
    const response = await axios.post(
      `http://auth-service:3000/api/auth/register`,
      req.body
    );
    res.status(201).json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error registering user" });
  }
};

// @desc    Login user via auth-service (calling auth-service API)
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const response = await axios.post(
      `http://auth-service:3000/api/auth/login`,
      req.body
    );
    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error logging in user" });
  }
};

module.exports = { getUsers, getUserProfile, registerUser, loginUser };
