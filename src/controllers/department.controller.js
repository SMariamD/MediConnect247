const Department = require('../models/department.model');

// Create department
exports.createDepartment = async (req, res) => {
    try {
        const department = new Department(req.body);
        await department.save();
        res.status(201).json(department);
    } catch (error) {
        res.status(400).json({
            error: 'Error creating department',
            details: error.message
        });
    }
};

// Get all departments
exports.getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.find({ active: true });
        res.json(departments);
    } catch (error) {
        res.status(500).json({
            error: 'Error fetching departments',
            details: error.message
        });
    }
};
