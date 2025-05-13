const User = require("../models/user.model");
const asyncHandler = require("../middleware/asyncHandler");

// Define all valid roles
const validRoles = ["Admin", "Doctor", "Nurse", "Clerk", "Paramedic"];

// Assign a role to a user
const assignRole = asyncHandler(async (req, res) => {
  const { userId, role } = req.body;

  // Check if the received role is valid
  if (!validRoles.includes(role.trim())) {
    return res.status(400).json({ message: "Invalid role" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Assign role as a string (not an ObjectId)
  user.role = role.trim();
  await user.save();

  res.json({ message: `Role '${role}' assigned to user`, user });
});

// Remove a role from a user (reset to 'Clerk' role by default)
const removeRole = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Prevent removing the Admin role
  if (user.role === "Admin") {
    return res.status(403).json({ message: "Cannot remove Admin role" });
  }

  // Reset role to 'Clerk'
  user.role = "Clerk";
  await user.save();

  res.json({ message: "Role removed, reset to 'Clerk'", user });
});

// Get all users and their roles
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password"); // Do not populate role since it's now a string
  res.json(users);
});

// Get all available roles
const getAllRoles = asyncHandler(async (req, res) => {
  res.json(validRoles); // Return the predefined list of valid roles
});

module.exports = { assignRole, removeRole, getAllUsers, getAllRoles };
