const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const DailyEntry = require('../models/DailyEntry');

describe('DailyEntry model validations', () => {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('calculates waste as weightBefore - weightAfter', async () => {
    const entry = await DailyEntry.create({
      stageId: new mongoose.Types.ObjectId(),
      technicianId: new mongoose.Types.ObjectId(),
      machineId: new mongoose.Types.ObjectId(),
      batchNumber: 'BATCH-001',
      weightBefore: 200,
      weightAfter: 150.25,
      date: new Date('2024-01-01T00:00:00Z'),
    });

    expect(entry.waste).toBeCloseTo(49.75, 5);
  });
});

