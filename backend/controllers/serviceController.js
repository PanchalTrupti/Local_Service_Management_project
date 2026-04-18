const { validationResult } = require('express-validator');
const Service = require('../models/Service');

exports.getProviderServices = async (req, res, next) => {
  try {
    const services = await Service.find({ provider: req.user._id })
      .populate('provider', 'name email')
      .sort({ createdAt: -1 });

    res.json({ data: services });
  } catch (err) {
    next(err);
  }
};

exports.listServices = async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (q) filter.title = { $regex: q, $options: 'i' };
    if (category) filter.category = category;

    const services = await Service.find(filter)
      .populate('provider', 'name email')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Service.countDocuments(filter);
    res.json({ data: services, meta: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) {
    next(err);
  }
};

exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', 'name email');
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (err) {
    next(err);
  }
};

exports.createService = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { title, description, category, price, currency = 'INR', priceType = 'fixed', location } = req.body;
  try {
    const service = new Service({ title, description, category, price, currency, priceType, location, provider: req.user._id });
    await service.save();
    res.status(201).json(service);
  } catch (err) {
    next(err);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not owner' });
    }
    const allowed = ['title', 'description', 'category', 'price', 'currency', 'priceType', 'location'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) service[field] = req.body[field];
    });
    await service.save();
    res.json(service);
  } catch (err) {
    next(err);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not owner' });
    }
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service removed' });
  } catch (err) {
    next(err);
  }
};