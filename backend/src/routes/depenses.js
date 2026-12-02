const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getCategoriesDepenses,
  createCategorieDepense,
  getDepenses,
  createDepense,
  annulerDepense,
  getBilanDepenses
} = require('../controllers/depenseController');

router.use(auth, isAdmin);

router.get('/categories', getCategoriesDepenses);
router.post('/categories', createCategorieDepense);
router.get('/', getDepenses);
router.post('/', createDepense);
router.patch('/:id/annuler', annulerDepense);
router.get('/bilan', getBilanDepenses);

module.exports = router;
