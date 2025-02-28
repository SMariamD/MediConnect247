const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
require("dotenv").config();

// Middleware to verify JWT token and authenticate user
const authenticateUser = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  // Skip token check if Admin (allow Admin to access without token)
  if (req.body.role === "Admin" && !token) {
    // Create a fake `req.user` for Admin since they don't need token
    req.user = { role: "Admin" }; // Add Admin directly
    return next(); // Skip token check for Admin
  }

  if (!token) {
    return res.status(401).json({ message: "Access Denied. No token provided." });
  }

  try {
    // Verify token and extract user data
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user details from DB
    req.user = await User.findById(decoded.userId).select("-password");
    if (!req.user) {
      return res.status(404).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please log in again."
          : "Invalid token. Authentication failed.",
    });
  }
};

// Middleware to restrict access based on roles
const authorizeRole = (...roles) => {
  return (req, res, next) => {

    if (!req.user?.role) {
      return res.status(403).json({ message: "Access Forbidden: No role assigned" });
    }

    // Check if user's role is in allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access Forbidden: Insufficient permissions" });
    }

    next();
  };
};

const registerPatientPermissions = authorizeRole("Clerk", "Admin");
const viewPatientDetailsPermissions = authorizeRole("Doctor", "Clerk", "Admin", "Nurse", "Paramedic"); // Expanded for Nurses & Paramedics
const listAllPatientsPermissions = authorizeRole("Clerk", "Admin");
const doctorPermissions = authorizeRole("Doctor");
const nursePermissions = authorizeRole("Nurse");
const paramedicPermissions = authorizeRole("Paramedic");

module.exports = {
  authenticateUser,
  authorizeRole,
  registerPatientPermissions,
  viewPatientDetailsPermissions,
  listAllPatientsPermissions,
  doctorPermissions,
  nursePermissions,
  paramedicPermissions,
};
