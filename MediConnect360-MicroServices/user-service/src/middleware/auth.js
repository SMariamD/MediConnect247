const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// Middleware to authenticate user based on token
const authenticateUser = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "Access Denied. No token provided." });
  }

  try {
    // Decode the token and verify it
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user based on the decoded userId and ensure the password is not included
    req.user = await User.findById(decoded.userId).select("-password");

    if (!req.user) {
      return res.status(404).json({ message: "User not found" });
    }

    // If token is expired or invalid, this will catch it
    if (decoded.exp < Date.now() / 1000) {
      return res.status(401).json({ message: "Token has expired" });
    }

    next();
  } catch (error) {
    console.error("Authentication error:", error); // Enhanced error logging
    return res.status(401).json({ message: "Invalid token. Authentication failed." });
  }
};

// Middleware to check if user is Admin
const authenticateAdmin = (req, res, next) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Access Denied. Admin privileges required." });
  }
  next();
};

module.exports = { authenticateUser, authenticateAdmin };
