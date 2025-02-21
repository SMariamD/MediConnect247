const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema({
  patientID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
    index: true,
  },
  ward: {
    type: String,
    required: true,
  },
  admissionDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Admitted', 'Pending'],
    default: 'Admitted',
  },
});

module.exports = mongoose.model('Admission', admissionSchema);