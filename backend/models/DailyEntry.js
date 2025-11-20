const mongoose = require('mongoose');

const DailyEntrySchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: true,
    },
    machineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Machine',
      required: true,
    },
    stageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stage',
      required: true,
    },
    batchNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    weightBefore: {
      type: Number,
      required: true,
      min: 0,
    },
    weightAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    waste: {
      type: Number,
      default: 0,
    },
    date: {
      type: Date,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    timestamps: false,
  }
);

DailyEntrySchema.pre('save', function computeWaste(next) {
  if (this.weightBefore != null && this.weightAfter != null) {
    this.waste = this.weightBefore - this.weightAfter;
  }
  next();
});

module.exports = mongoose.model('DailyEntry', DailyEntrySchema);

