const Service = require('../models/Service');
const CheckResult = require('../models/CheckResult');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Every query includes owner so users only see their own data
const findOwned = async (id, ownerId) => {
  const service = await Service.findOne({ _id: id, owner: ownerId });
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
};

exports.list = asyncHandler(async (req, res) => {
  const services = await Service.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ success: true, count: services.length, data: services });
});

exports.create = asyncHandler(async (req, res) => {
  const service = await Service.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, data: service });
});

exports.getOne = asyncHandler(async (req, res) => {
  const service = await findOwned(req.params.id, req.user._id);
  res.json({ success: true, data: service });
});

exports.update = asyncHandler(async (req, res) => {
  const service = await findOwned(req.params.id, req.user._id);
  Object.assign(service, req.body);
  await service.save();
  res.json({ success: true, data: service });
});

exports.remove = asyncHandler(async (req, res) => {
  const service = await findOwned(req.params.id, req.user._id);
  await CheckResult.deleteMany({ service: service._id });
  await service.deleteOne();
  res.json({ success: true, message: 'Service deleted' });
});

exports.checks = asyncHandler(async (req, res) => {
  const service = await findOwned(req.params.id, req.user._id);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = { service: service._id };
  if (req.query.from || req.query.to) {
    filter.checkedAt = {};
    if (req.query.from) filter.checkedAt.$gte = new Date(req.query.from);
    if (req.query.to) filter.checkedAt.$lte = new Date(req.query.to);
  }

  const [data, total] = await Promise.all([
    CheckResult.find(filter).sort('-checkedAt').skip((page - 1) * limit).limit(limit),
    CheckResult.countDocuments(filter),
  ]);
  res.json({ success: true, page, limit, total, pages: Math.ceil(total / limit), data });
});