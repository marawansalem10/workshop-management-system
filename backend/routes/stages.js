const express = require('express');
const Stage = require('../models/Stage');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const stages = await Stage.find().sort({ order: 1 });
    return res.json(stages);
  } catch (error) {
    console.error('Failed to fetch stages', error);
    return res.status(500).json({ message: 'Failed to fetch stages' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, order } = req.body;

    if (!name || order === undefined || order === null) {
      return res.status(400).json({ message: 'name and order are required' });
    }

    const stage = await Stage.create({ name, order });
    return res.status(201).json(stage);
  } catch (error) {
    console.error('Failed to create stage', error);
    return res.status(500).json({ message: 'Failed to create stage' });
  }
});

module.exports = router;

