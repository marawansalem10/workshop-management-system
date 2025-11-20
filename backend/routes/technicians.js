const express = require('express');
const Technician = require('../models/Technician');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const technicians = await Technician.find().populate({
      path: 'machineIds',
      select: 'name code',
    });
    return res.json(technicians);
  } catch (error) {
    console.error('Failed to fetch technicians', error);
    return res.status(500).json({ message: 'Failed to fetch technicians' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, code, machineIds = [] } = req.body;

    if (!name || !code) {
      return res
        .status(400)
        .json({ message: 'name and code are required fields' });
    }

    const technician = await Technician.create({ name, code, machineIds });
    await technician.populate({
      path: 'machineIds',
      select: 'name code',
    });
    return res.status(201).json(technician);
  } catch (error) {
    console.error('Failed to create technician', error);
    let message = 'Failed to create technician';
    if (error.code === 11000) {
      message = 'Technician code must be unique';
    }
    return res.status(500).json({ message });
  }
});

module.exports = router;

