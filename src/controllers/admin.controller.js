const { validationResult } = require('express-validator');
const User = require('../models/user.model');

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({
      error: 'Error fetching users',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Get user by ID (admin only)
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({
      error: 'Error fetching user',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Update user (admin only)
exports.updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updates = {
      role: req.body.role,
      isEmailVerified: req.body.isEmailVerified,
      active: req.body.active,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      department: req.body.department
    };

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({
      error: 'Error updating user',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({
      error: 'Error deleting user',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Get system stats (admin only)
exports.getSystemStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          verifiedUsers: {
            $sum: { $cond: [{ $eq: ['$isEmailVerified', true] }, 1, 0] }
          },
          roleStats: {
            $push: '$role'
          }
        }
      }
    ]);

    const roleCount = stats[0].roleStats.reduce((acc, role) => {
      acc[role] = (acc[role] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalUsers: stats[0].totalUsers,
      verifiedUsers: stats[0].verifiedUsers,
      unverifiedUsers: stats[0].totalUsers - stats[0].verifiedUsers,
      roleDistribution: roleCount
    });
  } catch (err) {
    res.status(500).json({
      error: 'Error fetching system stats',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};
