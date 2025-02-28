// Middleware to verify user info from API Gateway
const authenticateUser = async (req, res, next) => {
  const userId = req.header('x-user-id');
  const userRole = req.header('x-user-role');

  // Skip user check if Admin
  if (req.body.role === 'Admin') {
    req.user = { role: 'Admin' };
    return next();
  }

  if (!userId || !userRole) {
    return res.status(401).json({ message: 'Access Denied. Invalid user information.' });
  }

  req.user = { id: userId, role: userRole };
  next();
};

// Middleware to restrict access based on roles
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(403).json({ message: 'Access Forbidden: No role assigned' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access Forbidden: Role ${req.user.role} does not have permission for this action`
      });
    }

    next();
  };
};

// Common role-based middleware for patient service
const registerPatientPermissions = authorizeRole('Clerk', 'Admin');
const viewPatientDetailsPermissions = authorizeRole('Doctor', 'Clerk', 'Admin', 'Nurse', 'Paramedic');
const listAllPatientsPermissions = authorizeRole('Clerk', 'Admin');

module.exports = {
  authenticateUser,
  authorizeRole,
  registerPatientPermissions,
  viewPatientDetailsPermissions,
  listAllPatientsPermissions
};
