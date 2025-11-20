const express = require('express');
const Machine = require('../models/Machine');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const machines = await Machine.find().populate({
      path: 'stageId',
      select: 'name order',
    });
    return res.json(machines);
  } catch (error) {
    console.error('Failed to fetch machines', error);
    return res.status(500).json({ message: 'Failed to fetch machines' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, code, stageId } = req.body;

    if (!name || !code || !stageId) {
      return res
        .status(400)
        .json({ message: 'name, code, and stageId are required fields' });
    }

    const machine = await Machine.create({ name, code, stageId });
    await machine.populate({ path: 'stageId', select: 'name order' });
    return res.status(201).json(machine);
  } catch (error) {
    console.error('Failed to create machine', error);
    let message = 'Failed to create machine';
    if (error.code === 11000) {
      message = 'Machine code must be unique';
    }
    return res.status(500).json({ message });
  }
});

module.exports = router;

