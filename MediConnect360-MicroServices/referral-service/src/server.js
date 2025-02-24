const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const { connectQueue } = require('./utils/messageQueue');
const referralRoutes = require('./routes/referral.routes');

// Load environment variables
require('dotenv').config();

const app = express();
const PORT = process.env.REFERRAL_SERVICE_PORT || 3003;

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());

// Routes
app.use('/api/referrals', referralRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

// Function to attempt RabbitMQ connection with retries
const connectWithRetry = async (retries = 5, interval = 5000) => {
  for (let i = 0; i < retries; i++) {
    try {
      await connectQueue();
      console.log('Successfully connected to RabbitMQ');
      return true;
    } catch (err) {
      console.error(`RabbitMQ connection attempt ${i + 1} failed:`, err.message);
      if (i < retries - 1) {
        console.log(`Retrying in ${interval/1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
  }
  return false;
};

// Initialize services and start server
const initializeServices = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Connect to RabbitMQ with retries
    const rabbitMQConnected = await connectWithRetry();
    if (!rabbitMQConnected) {
      throw new Error('Failed to connect to RabbitMQ after multiple retries');
    }

    // Start server only after all connections are established
    app.listen(PORT, () => {
      console.log(`Referral Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Service initialization failed:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection:', error);
  process.exit(1);
});

initializeServices();