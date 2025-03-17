/**
 * MediConnect-360 Security Enhancements
 * 
 * This module provides middleware and configuration to address security issues 
 * identified in the OWASP ZAP security scan.
 */

// Security headers middleware to address the issues identified by ZAP
const securityMiddleware = (app) => {
  // Remove X-Powered-By header to prevent information disclosure
  app.disable('x-powered-by');

  // Middleware to set security headers
  app.use((req, res, next) => {
    // Set Cache-Control for sensitive endpoints
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    
    // Set Content Security Policy (CSP)
    // Replace 'default-src *' with specific sources to fix wildcard directive issue
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'"
    );
    
    // Set Permissions Policy header
    res.setHeader(
      'Permissions-Policy',
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()'
    );
    
    // Fix Cross-Domain Misconfiguration with proper CORS headers
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:4010'); // API Gateway URL
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, x-user-id, x-user-role');
    
    // Add other security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    next();
  });
};

/**
 * Usage Instructions:
 * 
 * Add this middleware to each microservice by adding the following code to the main app file:
 * 
 * const securityMiddleware = require('./security-fixes');
 * securityMiddleware(app); // Add this before defining any routes
 * 
 * This should be applied to the Auth, Patient, and Treatment services.
 */

module.exports = securityMiddleware;
