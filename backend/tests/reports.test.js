const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const DailyEntry = require('../models/DailyEntry');
const Stage = require('../models/Stage');
const Technician = require('../models/Technician');
const Machine = require('../models/Machine');
const reportsRouter = require('../routes/reports');

const { fetchTechnicianProduction, fetchStageProduction } = reportsRouter;

describe('Report aggregations', () => {
  let mongo;
  let stage;
  let technician;
  let machine;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();

    stage = await Stage.create({ name: 'Drying', order: 1 });
    technician = await Technician.create({
      name: 'Alice',
      code: 'TECH-A',
      machineIds: [],
    });
    machine = await Machine.create({
      name: 'Dryer',
      code: 'MACH-A',
      stageId: stage._id,
    });
    technician.machineIds = [machine._id];
    await technician.save();

    const now = new Date('2024-05-01T12:00:00Z');
    await DailyEntry.create([
      {
        stageId: stage._id,
        technicianId: technician._id,
        machineId: machine._id,
        batchNumber: 'BATCH-1',
        weightBefore: 120,
        weightAfter: 100,
        date: now,
      },
      {
        stageId: stage._id,
        technicianId: technician._id,
        machineId: machine._id,
        batchNumber: 'BATCH-2',
        weightBefore: 90,
        weightAfter: 70.5,
        date: new Date(now.getTime() + 3600 * 1000),
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('returns accurate technician production aggregates', async () => {
    const results = await fetchTechnicianProduction({});
    expect(results).toHaveLength(1);
    const [row] = results;
    expect(row.technicianName).toBe('Alice');
    expect(row.countEntries).toBe(2);
    expect(row.totalProduced).toBeCloseTo(170.5, 2);
    expect(row.totalWaste).toBeCloseTo(39.5, 2);
  });

  it('returns accurate stage production aggregates', async () => {
    const results = await fetchStageProduction({});
    expect(results).toHaveLength(1);
    const [row] = results;
    expect(row.stageName).toBe('Drying');
    expect(row.totalProduced).toBeCloseTo(170.5, 2);
    expect(row.totalWaste).toBeCloseTo(39.5, 2);
  });
});

