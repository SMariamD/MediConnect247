require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const treatmentRoutes = require('./routes/treatmentRoutes');
const referralRoutes = require('./routes/referralRoutes');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB - deferred for testing
const connectDB = () => {
  return mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB Atlas');
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
      if (process.env.NODE_ENV !== 'test') {
        process.exit(1);
      }
    });
};

// Only connect automatically if not being used for testing
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Routes
app.use('/api/treatments', treatmentRoutes);
app.use('/api/referrals', referralRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Treatment service is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Treatment service running on port ${PORT}`);
  });
}

// Export app for testing
module.exports = app;
