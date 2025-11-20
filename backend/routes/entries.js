const express = require('express');
const DailyEntry = require('../models/DailyEntry');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const {
      stageId,
      technicianId,
      machineId,
      batchNumber,
      weightBefore,
      weightAfter,
      date,
    } = req.body;

    const requiredFields = {
      stageId,
      technicianId,
      batchNumber,
      weightBefore,
      weightAfter,
      date,
    };

    const missing = Object.entries(requiredFields)
      .filter(([, value]) => value === undefined || value === null || value === '')
      .map(([key]) => key);

    if (missing.length) {
      return res
        .status(400)
        .json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (Number(weightBefore) < 0 || Number(weightAfter) < 0) {
      return res
        .status(400)
        .json({ message: 'Weights must be zero or positive values.' });
    }

    if (Number(weightAfter) > Number(weightBefore)) {
      return res.status(400).json({
        message: 'weightAfter cannot be greater than weightBefore.',
      });
    }

    const duplicate = await DailyEntry.findOne({
      stageId,
      technicianId,
      batchNumber,
      date: parsedDate,
    });

    if (duplicate) {
      return res.status(400).json({
        message: 'An entry for this technician, stage, batch and date exists.',
      });
    }

    const entryData = {
      stageId,
      technicianId,
      machineId,
      batchNumber,
      weightBefore,
      weightAfter,
      waste: weightBefore - weightAfter,
      date: parsedDate,
    };

    const entry = await DailyEntry.create(entryData);
    await entry.populate([
      { path: 'technicianId', select: 'name' },
      { path: 'stageId', select: 'name' },
    ]);

    return res.status(201).json(entry);
  } catch (error) {
    console.error('Failed to create entry', error);
    return res.status(500).json({ message: 'Failed to create entry' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { from, to, technicianId, stageId } = req.query;
    const filters = {};

    if (from || to) {
      filters.date = {};
      if (from) {
        const fromDate = new Date(from);
        if (Number.isNaN(fromDate.getTime())) {
          return res.status(400).json({ message: 'Invalid from date' });
        }
        filters.date.$gte = fromDate;
      }
      if (to) {
        const toDate = new Date(to);
        if (Number.isNaN(toDate.getTime())) {
          return res.status(400).json({ message: 'Invalid to date' });
        }
        filters.date.$lte = toDate;
      }
    }

    if (technicianId) {
      filters.technicianId = technicianId;
    }

    if (stageId) {
      filters.stageId = stageId;
    }

    const entries = await DailyEntry.find(filters)
      .populate({ path: 'technicianId', select: 'name' })
      .populate({ path: 'stageId', select: 'name order' })
      .sort({ date: -1, createdAt: -1 });

    return res.json(entries);
  } catch (error) {
    console.error('Failed to fetch entries', error);
    return res.status(500).json({ message: 'Failed to fetch entries' });
  }
});

module.exports = router;

