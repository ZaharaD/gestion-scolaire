const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin, isAdminOrPedagogique } = require('../middleware/roleCheck');
const {
  getInscriptions,
  createInscription,
  updateInscription,
  deleteInscription
} = require('../controllers/inscriptionController');

router.get('/', auth, isAdminOrPedagogique, getInscriptions);
router.post('/', auth, isAdmin, createInscription);
router.put('/:id', auth, isAdmin, updateInscription);
router.delete('/:id', auth, isAdmin, deleteInscription);

module.exports = router;
