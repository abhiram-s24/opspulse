const Incident = require('../models/Incident');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const findOwned = async (id, ownerId) => {
  const incident = await Incident.findOne({ _id: id, owner: ownerId });
  if (!incident) throw new ApiError(404, 'Incident not found');
  return incident;
};

exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const filter = { owner: req.user._id };
  if (req.query.status === 'open') filter.resolvedAt = null;
  if (req.query.status === 'resolved') filter.resolvedAt = { $ne: null };
  if (['low', 'medium', 'high'].includes(req.query.severity)) filter.severity = req.query.severity;
  if (req.query.service) filter.service = req.query.service;

  const [data, total] = await Promise.all([
    Incident.find(filter)
      .populate('service', 'name url')
      .sort('-startedAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Incident.countDocuments(filter),
  ]);
  res.json({ success: true, page, limit, total, pages: Math.ceil(total / limit), data });
});

exports.update = asyncHandler(async (req, res) => {
  const incident = await findOwned(req.params.id, req.user._id);
  incident.severity = req.body.severity;
  await incident.save();
  res.json({ success: true, data: incident });
});

exports.addNote = asyncHandler(async (req, res) => {
  const incident = await findOwned(req.params.id, req.user._id);
  incident.notes.push({ text: req.body.text });
  await incident.save();
  res.status(201).json({ success: true, data: incident });
});