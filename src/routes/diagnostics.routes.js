// src/routes/diagnostics.routes.js
const express = require('express');
const router = express.Router();

// Import necessary controllers for handling pathology/radiology
const {
  registerPathologyTest,
  getPathologyTestDetails,
  registerRadiologyTest,
  getRadiologyTestDetails,
} = require('../controllers/diagnostics.controller');

// Import validation and authentication middleware
const { validatePathologyData, validateRadiologyData } = require('../middleware/validation');
const { auth, authorize } = require('../middleware/auth.middleware');

// Pathology routes
router.post('/pathology/register', auth, authorize('doctor'), validatePathologyData, registerPathologyTest);
router.get('/pathology/:id', auth, getPathologyTestDetails);

// Radiology routes
router.post('/radiology/register', auth, authorize('doctor'), validateRadiologyData, registerRadiologyTest);
router.get('/radiology/:id', auth, getRadiologyTestDetails);

module.exports = router;