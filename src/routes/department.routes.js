const express = require('express');
const departmentController = require('../controllers/department.controller');
const { auth, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Create department (admin only)
router.post('/', auth, authorize('admin'), departmentController.createDepartment);

// Get all departments (accessible to all authenticated users)
router.get('/', auth, departmentController.getAllDepartments);

module.exports = router;
