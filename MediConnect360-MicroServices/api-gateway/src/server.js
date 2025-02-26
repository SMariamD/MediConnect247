const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const { authenticateUser } = require('./middleware/auth');
require('dotenv').config();

const app = express();

// Basic security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 900000, // 15 minutes
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Proxy configuration
const patientServiceProxy = createProxyMiddleware({
  target: process.env.PATIENT_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/patients': '/' // Remove /api/patients from the URL
  }
});

const referralServiceProxy = createProxyMiddleware({
  target: process.env.REFERRAL_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/referrals': '/' // Remove /api/referrals from the URL
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes with authentication
app.use('/api/patients', authenticateUser, patientServiceProxy);
app.use('/api/referrals', authenticateUser, referralServiceProxy);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
