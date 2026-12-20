const router = require('express').Router();
const c = require('../controllers/expenseController');
const { createRules, updateRules, idParam, listQuery } = require('../middleware/validate');

router.get('/summary', listQuery, c.summary); // must be before '/:id'
router.get('/export', listQuery, c.exportCsv);
router.get('/', listQuery, c.list);
router.post('/', createRules, c.create);
router.get('/:id', idParam, c.getOne);
router.put('/:id', idParam, updateRules, c.update);
router.delete('/:id', idParam, c.remove);

module.exports = router;
