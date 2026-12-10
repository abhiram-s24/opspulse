const mongoose = require('mongoose');

const checkResultSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  status: { type: String, enum: ['up', 'down'], required: true },
  statusCode: { type: Number, default: null },
  responseMs: { type: Number, default: null },
  error: { type: String, default: null },
  checkedAt: { type: Date, default: Date.now },
});

// Fast "latest checks for a service" queries
checkResultSchema.index({ service: 1, checkedAt: -1 });
// TTL: MongoDB deletes documents 30 days after checkedAt
checkResultSchema.index({ checkedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = mongoose.model('CheckResult', checkResultSchema);