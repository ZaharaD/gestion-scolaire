const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { getAll, getById, create, update } = require('../controllers/etablissementController');

router.use(auth, isAdmin);

router.get('/', getAll);
router.post('/', create);
router.get('/:id', getById);
router.put('/:id', update);

module.exports = router;
