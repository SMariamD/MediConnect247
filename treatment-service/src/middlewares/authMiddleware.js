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

// Middleware to check if patient exists (via patient service)
const patientExists = async (req, res, next) => {
  try {
    const patientId = req.body.patientId || req.params.patientId;
    
    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }
    
    const patientServiceUrl = process.env.PATIENT_SERVICE_URL || 'http://patient-service:3002';
    
    try {
      const response = await axios.get(`${patientServiceUrl}/api/patients/${patientId}`, {
        headers: { Authorization: req.header('Authorization') }
      });
      
      if (response.data) {
        // Add patient data to request for use in controllers
        req.patient = response.data;
        next();
      } else {
        res.status(404).json({ message: 'Patient not found' });
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      console.error('Error verifying patient:', error.message);
      res.status(500).json({ message: 'Error verifying patient' });
    }
  } catch (error) {
    console.error('Patient verification error:', error);
    res.status(500).json({ message: 'Server error during patient verification' });
  }
};

module.exports = { auth, authorize, patientExists };
