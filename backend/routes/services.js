const express = require('express');
const { body } = require('express-validator');
const { listServices, getService, createService, updateService, deleteService, getProviderServices } = require('../controllers/serviceController');
const { auth, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', listServices);
router.get('/provider/my-services', auth, getProviderServices);
router.get('/:id', getService);
router.post('/', auth, authorizeRoles('provider', 'admin'),
  body('title').notEmpty(),
  body('description').notEmpty(),
  body('category').notEmpty(),
  body('price').isNumeric(),
  body('currency').optional().isString(),
  body('priceType').optional().isIn(['fixed', 'hourly', 'per_service']),
  createService);
router.put('/:id', auth, authorizeRoles('provider', 'admin'), updateService);
router.delete('/:id', auth, authorizeRoles('provider', 'admin'), deleteService);

module.exports = router;
