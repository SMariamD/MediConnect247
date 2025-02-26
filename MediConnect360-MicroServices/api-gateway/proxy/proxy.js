const axios = require('axios');

const forwardRequest = async (req, res, serviceUrl) => {
  try {
    const response = await axios({
      method: req.method,
      url: serviceUrl + req.originalUrl,
      data: req.body,
      headers: req.headers
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Error forwarding request:', error);
    res.status(500).json({ message: 'Error forwarding request' });
  }
};

module.exports = forwardRequest;
