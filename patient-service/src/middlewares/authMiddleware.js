const jwt = require('jsonwebtoken');
const axios = require('axios');

// Middleware to authenticate JWT token
const auth = async (req, res, next) => {
  // Get token from header
  const authHeader = req.header('Authorization');
  
  // Check if no token
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }
  
  // Extract token without 'Bearer ' prefix
  const token = authHeader.split(' ')[1];
  
  try {
    // Verify token locally
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add user from payload to request
    req.user = decoded;
    next();
  } catch (error) {
    // If local verification fails, try verifying with auth service
    try {
      const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      const response = await axios.get(`${authServiceUrl}/api/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data && response.data.valid) {
        req.user = response.data.user;
        next();
      } else {
        res.status(401).json({ message: 'Token is not valid' });
      }
    } catch (verifyError) {
      console.error('Auth verification error:', verifyError.message);
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token has expired' });
      }
      res.status(401).json({ message: 'Token is not valid' });
    }
  }
};

// Middleware to check user role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `User role ${req.user.role} is not authorized to access this resource` 
      });
    }
    next();
  };
};

module.exports = { auth, authorize };
