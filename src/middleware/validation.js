exports.validatePathologyData = (req, res, next) => {
    const { testName, patientId, testDate, results } = req.body;
    if (!testName || !patientId || !testDate || !results) {
      return res.status(400).json({ error: 'All fields (testName, patientId, testDate, results) are required.' });
    }
    next();
  };
  // Validate Radiology Test Data
  exports.validateRadiologyData = (req, res, next) => {
    const { testType, patientId, testDate, results } = req.body;
    if (!testType || !patientId || !testDate || !results) {
      return res.status(400).json({ error: 'All fields (testType, patientId, testDate, results) are required.' });
    }
    next();
  };