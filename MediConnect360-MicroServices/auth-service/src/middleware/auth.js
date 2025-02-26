const jwt = require("jsonwebtoken");
const axios = require("axios");

const authenticateUser = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "Access Denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userResponse = await axios.get(`http://localhost:3002/api/user/${decoded.email}`);
    req.user = userResponse.data;

    if (!req.user) {
      return res.status(404).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token. Authentication failed." });
  }
};

module.exports = { authenticateUser };
