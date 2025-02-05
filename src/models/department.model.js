const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        enum: [
            'Medicine',
            'Surgery',
            'Orthopedics',
            'Pediatrics',
            'ENT',
            'Ophthalmology',
            'Gynecology',
            'Dermatology',
            'Oncology',
            'CCU',
            'ICU'
        ]
    },
    description: {
        type: String,
        required: true
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
