const express = require('express');
const mongoose = require('mongoose');
const DailyEntry = require('../models/DailyEntry');

const router = express.Router();

function parseDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function roundToTwo(value) {
  if (value === null || value === undefined) {
    return 0;
  }
  const num =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(value)
        : Number(value);
  if (Number.isNaN(num)) {
    return 0;
  }
  return Math.round(num * 100) / 100;
}

function buildMatchFilters({ from, to, technicianId, stageId }) {
  const filters = {};

  if (from || to) {
    const range = {};
    if (from) {
      const fromDate = parseDate(from);
      if (!fromDate) {
        throw new Error('Invalid from date');
      }
      range.$gte = fromDate;
    }
    if (to) {
      const toDate = parseDate(to);
      if (!toDate) {
        throw new Error('Invalid to date');
      }
      range.$lte = toDate;
    }
    filters.date = range;
  }

  if (technicianId) {
    if (!mongoose.Types.ObjectId.isValid(technicianId)) {
      throw new Error('Invalid technicianId');
    }
    filters.technicianId = new mongoose.Types.ObjectId(technicianId);
  }

  if (stageId) {
    if (!mongoose.Types.ObjectId.isValid(stageId)) {
      throw new Error('Invalid stageId');
    }
    filters.stageId = new mongoose.Types.ObjectId(stageId);
  }

  return filters;
}

async function fetchTechnicianProduction(filtersInput = {}) {
  const filters = buildMatchFilters(filtersInput);

  const pipeline = [
    { $match: filters },
    {
      $group: {
        _id: '$technicianId',
        totalProduced: { $sum: '$weightAfter' },
        totalWaste: { $sum: '$waste' },
        countEntries: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'technicians',
        localField: '_id',
        foreignField: '_id',
        as: 'technician',
      },
    },
    {
      $unwind: {
        path: '$technician',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        technicianId: '$_id',
        technicianName: '$technician.name',
        totalProduced: 1,
        totalWaste: 1,
        countEntries: 1,
      },
    },
    {
      $sort: {
        technicianName: 1,
      },
    },
  ];

  const results = await DailyEntry.aggregate(pipeline);
  return results.map((item) => ({
    ...item,
    totalProduced: roundToTwo(item.totalProduced),
    totalWaste: roundToTwo(item.totalWaste),
    countEntries: item.countEntries ?? 0,
  }));
}

async function fetchStageProduction(filtersInput = {}) {
  const filters = buildMatchFilters(filtersInput);

  const pipeline = [
    { $match: filters },
    {
      $group: {
        _id: '$stageId',
        totalProduced: { $sum: '$weightAfter' },
        totalWaste: { $sum: '$waste' },
      },
    },
    {
      $lookup: {
        from: 'stages',
        localField: '_id',
        foreignField: '_id',
        as: 'stage',
      },
    },
    {
      $unwind: {
        path: '$stage',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        stageId: '$_id',
        stageName: '$stage.name',
        order: '$stage.order',
        totalProduced: 1,
        totalWaste: 1,
      },
    },
    { $sort: { order: 1, stageName: 1 } },
  ];

  const results = await DailyEntry.aggregate(pipeline);
  return results.map((item) => ({
    ...item,
    totalProduced: roundToTwo(item.totalProduced),
    totalWaste: roundToTwo(item.totalWaste),
  }));
}

router.get('/technician-production', async (req, res) => {
  try {
    const rounded = await fetchTechnicianProduction(req.query);
    return res.json(rounded);
  } catch (error) {
    console.error('Failed to fetch technician production report', error);
    if (error.message.startsWith('Invalid')) {
      return res.status(400).json({ message: error.message });
    }
    return res
      .status(500)
      .json({ message: 'Failed to fetch technician production report' });
  }
});

router.get('/stage-production', async (req, res) => {
  try {
    const rounded = await fetchStageProduction(req.query);
    return res.json(rounded);
  } catch (error) {
    console.error('Failed to fetch stage production report', error);
    if (error.message.startsWith('Invalid')) {
      return res.status(400).json({ message: error.message });
    }
    return res
      .status(500)
      .json({ message: 'Failed to fetch stage production report' });
  }
});

module.exports = router;
module.exports.fetchTechnicianProduction = fetchTechnicianProduction;
module.exports.fetchStageProduction = fetchStageProduction;

