const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const axios = require("axios");

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Call user service to check if user exists by making an API request
    const userResponse = await axios.get(`http://localhost:3002/api/user/${email}`);
    const user = userResponse.data;

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check if password is correct
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Create JWT payload
    const payload = {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    // Generate JWT token
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({ token });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Admin only
const registerUser = async (req, res) => {
  const { name, email, password, role, department } = req.body;

  try {
    // Check if user already exists
    let user = await axios.get(`http://localhost:3002/api/user/${email}`); // Check via user-service
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    user = {
      name,
      email,
      password: hashedPassword,
      role,
      department,
    };

    // Save user to database via user-service (this is just an example)
    await axios.post("http://localhost:3002/api/user", user);

    // Create JWT payload
    const payload = {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    // Generate JWT token
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(201).json({ token });
  } catch (error) {
    console.error("Error in registration:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser, loginUser };
