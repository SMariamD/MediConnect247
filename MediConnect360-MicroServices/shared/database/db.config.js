// db.config.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Use the MongoDB URI from environment variables
    const dbURI = process.env.MONGODB_URI;

    // Connect to the MongoDB database
    await mongoose.connect(dbURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
    process.exit(1); // Exit the application if DB connection fails
  }
};

module.exports = connectDB;
