const mongoose = require('mongoose');

const pathologySchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  testName: {
    type: String,
    required: true
  },
  testDate: {
    type: Date,
    default: Date.now
  },
  results: {
    type: String,
    required: true // Can be a URL or base64 encoded data
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed'],
    default: 'Pending'
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Pathology', pathologySchema);