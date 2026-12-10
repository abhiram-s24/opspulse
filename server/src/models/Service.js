const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true },
    intervalMin: { type: Number, default: 5, min: 1, max: 60 },
    expectedStatus: { type: Number, default: 200, min: 100, max: 599 },
    isActive: { type: Boolean, default: true },
    lastCheckedAt: { type: Date, default: null },
    consecutiveFailures: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);