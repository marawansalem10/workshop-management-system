const mongoose = require('mongoose');

const BatchSchema = new mongoose.Schema(
  {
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

BatchSchema.index({ stageId: 1, batchNumber: 1 }, { unique: true });

module.exports = mongoose.model('Batch', BatchSchema);

