const router = require('express').Router();
const ctrl = require('../controllers/incident.controller');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { updateIncidentSchema, noteSchema } = require('../validators/incident.validator');

router.use(protect);

router.get('/', ctrl.list);
router.patch('/:id', validate(updateIncidentSchema), ctrl.update);
router.post('/:id/notes', validate(noteSchema), ctrl.addNote);

module.exports = router;