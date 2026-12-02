const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getAnneesScolaires,
  createAnneeScolaire,
  updateAnneeScolaire
} = require('../controllers/anneeScolaireController');

router.use(auth, isAdmin);

router.get('/', getAnneesScolaires);
router.post('/', createAnneeScolaire);
router.put('/:id', updateAnneeScolaire);

module.exports = router;
