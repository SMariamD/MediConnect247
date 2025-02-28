const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware to verify JWT token and authenticate user
const authenticateUser = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  // Skip token check if Admin (allow Admin to access without token)
  if (req.body.role === 'Admin' && !token) {
    req.user = { role: 'Admin' }; // Add Admin directly
    return next(); // Skip token check for Admin
  }

  if (!token) {
    return res.status(401).json({ message: 'Access Denied. No token provided.' });
  }

  try {
    // Verify token and extract user data
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    if (!req.user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Forward the user info to the microservices
    req.headers['x-user-id'] = req.user.id;
    req.headers['x-user-role'] = req.user.role;

    next();
  } catch (error) {
    return res.status(401).json({
      message: error.name === 'TokenExpiredError'
        ? 'Session expired. Please log in again.'
        : 'Invalid token. Authentication failed.',
    });
  }
};

// Middleware to restrict access based on roles
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(403).json({ message: 'Access Forbidden: No role assigned' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access Forbidden: Insufficient permissions' });
    }

    next();
  };
};

module.exports = { authenticateUser, authorizeRole };
