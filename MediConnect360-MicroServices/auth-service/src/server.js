const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('../../shared/database/db.config'); // Import the shared DB config
const userRoutes = require('./routes/auth.routes');

dotenv.config(); // Initialize dotenv to load environment variables

const app = express();
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', userRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('Welcome to the Auth Service');
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
