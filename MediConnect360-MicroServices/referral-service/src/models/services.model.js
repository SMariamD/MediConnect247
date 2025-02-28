const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    department: {
      type: String,
      enum: [
        'Medicine', 'Surgery', 'Orthopedics', 'Pediatrics', 'ENT',
        'Ophthalmology', 'Gynecology', 'Dermatology', 'Oncology',
        'CCU', 'ICU', 'Radiology', 'Pathology', 'Physiotherapy', 'Blood Bank', 'Operation Theatres'
      ],
      required: true,
    },
    serviceName: {
      type: String,
      required: true,
    },
    description: String,
  },
  { timestamps: true }
);

const Service = mongoose.model('Service', serviceSchema);
module.exports = Service;
