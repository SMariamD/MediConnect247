const Service = require('../models/services.model');

// Fetch Services by Department
const getServicesByDepartment = async (req, res) => {
  const { department } = req.params;
  try {
    const services = await Service.find({ department });

    if (!services.length) {
      return res.status(404).json({ message: "No services found for this department" });
    }

    res.status(200).json({ services });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// Add a New Service (Admin/Doctor only)
const addService = async (req, res) => {
  const { department, serviceName, description } = req.body;
  try {
    const newService = new Service({ department, serviceName, description });
    await newService.save();

    res.status(201).json({ message: "Service added successfully", service: newService });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// Fetch All Services (Available to all authenticated users)
const getAllServices = async (req, res) => {
  try {
    const services = await Service.find(); // Fetch all services from the database
    if (!services || services.length === 0) {
      return res.status(404).json({ message: "No services found" });
    }
    res.status(200).json({ services });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

module.exports = { getServicesByDepartment, addService, getAllServices };