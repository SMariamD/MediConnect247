// Middleware to verify user info from API Gateway
const authenticateUser = async (req, res, next) => {
  const userId = req.header('x-user-id');
  const userRole = req.header('x-user-role');

  if (!userId || !userRole) {
    return res.status(401).json({ message: 'Access Denied. Invalid user information.' });
  }

  req.user = { id: userId, role: userRole };
  next();
};

// Middleware to check if the user has a specific role
const authorizeRole = (role) => {
  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(403).json({ message: 'Access Forbidden: No role assigned' });
    }

    if (req.user.role !== role && req.user.role !== 'Admin') {
      return res.status(403).json({
        message: `Access Forbidden: Role ${req.user.role} does not have permission for this action`
      });
    }

    next();
  };
};

module.exports = { authenticateUser, authorizeRole };