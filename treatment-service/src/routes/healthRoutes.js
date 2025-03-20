const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

/**
 * @route GET /health
 * @desc Health check endpoint for Nagios monitoring
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    // Check database connection
    const dbState = mongoose.connection.readyState;
    const dbStatus = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    const health = {
      uptime: process.uptime(),
      message: 'OK',
      timestamp: Date.now(),
      service: 'treatment-service',
      database: {
        status: dbStatus[dbState] || 'unknown'
      }
    };

    // Return 503 if database is not connected
    if (dbState !== 1) {
      health.message = 'ERROR';
      health.database.error = 'Database is not connected';
      return res.status(503).json(health);
    }

    return res.status(200).json(health);
  } catch (error) {
    return res.status(500).json({
      message: 'ERROR',
      error: error.message,
      service: 'treatment-service',
      timestamp: Date.now()
    });
  }
});

/**
 * @route GET /health/deep
 * @desc Deep health check including treatment and referral systems
 * @access Public
 */
router.get('/deep', async (req, res) => {
  try {
    // Basic health check first
    const dbState = mongoose.connection.readyState;
    const dbStatus = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    const health = {
      uptime: process.uptime(),
      message: 'OK',
      timestamp: Date.now(),
      service: 'treatment-service',
      checks: {
        database: {
          status: dbStatus[dbState] === 'connected' ? 'pass' : 'fail'
        },
        // Check if the required models exist
        models: {
          status: mongoose.modelNames().includes('Referral') ? 'pass' : 'fail'
        }
      }
    };

    // Calculate overall status
    const isAllPassing = Object.values(health.checks).every(check => check.status === 'pass');
    health.status = isAllPassing ? 'pass' : 'fail';
    
    const statusCode = isAllPassing ? 200 : 503;
    return res.status(statusCode).json(health);
  } catch (error) {
    return res.status(500).json({
      message: 'ERROR',
      error: error.message,
      service: 'treatment-service',
      timestamp: Date.now()
    });
  }
});

module.exports = router;
