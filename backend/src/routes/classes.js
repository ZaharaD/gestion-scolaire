const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin, isAdminOrPedagogique } = require('../middleware/roleCheck');
const { getAll, getById, create, update, assignTeacher } = require('../controllers/classeController');

router.get('/', auth, isAdminOrPedagogique, getAll);
router.post('/', auth, isAdmin, create);
router.get('/:id', auth, isAdminOrPedagogique, getById);
router.put('/:id', auth, isAdmin, update);
router.post('/:id/assign-teacher', auth, isAdmin, assignTeacher);

module.exports = router;
