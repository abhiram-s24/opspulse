const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startedAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date, default: null },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    notes: [noteSchema],
  },
  { timestamps: true }
);

incidentSchema.index({ service: 1, resolvedAt: 1 });

module.exports = mongoose.model('Incident', incidentSchema);