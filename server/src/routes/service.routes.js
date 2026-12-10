const router = require('express').Router();
const ctrl = require('../controllers/service.controller');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { createServiceSchema, updateServiceSchema } = require('../validators/service.validator');

router.use(protect); // every service route requires login

router.route('/')
  .get(ctrl.list)
  .post(validate(createServiceSchema), ctrl.create);

router.route('/:id')
  .get(ctrl.getOne)
  .put(validate(updateServiceSchema), ctrl.update)
  .delete(ctrl.remove);

router.get('/:id/checks', ctrl.checks);

module.exports = router;