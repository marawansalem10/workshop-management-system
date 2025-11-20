const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const Stage = require('../models/Stage');
const Machine = require('../models/Machine');
const Technician = require('../models/Technician');
const Batch = require('../models/Batch');
const DailyEntry = require('../models/DailyEntry');

async function run() {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fullstackproject';
  const suffix = Date.now().toString();

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for verification');

    const stage = await Stage.create({
      name: `Mixing ${suffix}`,
      order: 1,
    });

    const machine = await Machine.create({
      name: `Mixer ${suffix}`,
      code: `MIX-${suffix}`,
      stageId: stage._id,
    });

    const technician = await Technician.create({
      name: `Tech ${suffix}`,
      code: `TECH-${suffix}`,
      machineIds: [machine._id],
    });

    const batch = await Batch.create({
      stageId: stage._id,
      batchNumber: `BATCH-${suffix}`,
    });

    const dailyEntry = await DailyEntry.create({
      technicianId: technician._id,
      machineId: machine._id,
      stageId: stage._id,
      batchNumber: batch.batchNumber,
      weightBefore: 120,
      weightAfter: 100,
      date: new Date(),
    });

    console.log('Stage saved:', stage._id.toString());
    console.log('Machine saved:', machine._id.toString());
    console.log('Technician saved:', technician._id.toString());
    console.log('Batch saved:', batch._id.toString());
    console.log(
      'DailyEntry saved with waste:',
      dailyEntry.waste,
      'and id:',
      dailyEntry._id.toString()
    );
  } catch (error) {
    console.error('Model verification failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

run();

