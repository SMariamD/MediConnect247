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
      service: 'auth-service',
      version: require('../../package.json').version,
      environment: process.env.NODE_ENV || 'development',
      hostname: require('os').hostname(),
      system: {
        memory: {
          free: `${Math.round(require('os').freemem() / 1024 / 1024)} MB`,
          total: `${Math.round(require('os').totalmem() / 1024 / 1024)} MB`,
          usage: `${Math.round((require('os').totalmem() - require('os').freemem()) / require('os').totalmem() * 100)}%`
        },
        cpu: {
          cores: require('os').cpus().length,
          model: require('os').cpus()[0].model,
          platform: require('os').platform(),
          architecture: require('os').arch()
        }
      },
      database: {
        status: dbStatus[dbState] || 'unknown',
        name: mongoose.connection.name || 'auth-db',
        host: mongoose.connection.host || 'localhost'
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
      service: 'auth-service',
      timestamp: Date.now()
    });
  }
});

/**
 * @route GET /health/deep
 * @desc Deep health check including authentication system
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
      service: 'auth-service',
      checks: {
        database: {
          status: dbStatus[dbState] === 'connected' ? 'pass' : 'fail'
        },
        environment: {
          status: process.env.JWT_SECRET ? 'pass' : 'fail'  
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
      service: 'auth-service',
      timestamp: Date.now()
    });
  }
});

module.exports = router;