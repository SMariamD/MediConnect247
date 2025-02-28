const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('../../shared/database/db.config');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const userRoutes = require('./routes/user.routes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/users', userRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('Welcome to the User Service');
});

// Server setup
const PORT = process.env.USER_SERVICE_PORT || 3004;
app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});
