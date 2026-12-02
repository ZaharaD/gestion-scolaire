const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getAbonnements,
  createAbonnement,
  getPaiementsCantine,
  createPaiementCantine,
  getBilanCantine
} = require('../controllers/cantineController');

router.use(auth, isAdmin);

router.get('/abonnements', getAbonnements);
router.post('/abonnements', createAbonnement);
router.get('/paiements', getPaiementsCantine);
router.post('/paiements', createPaiementCantine);
router.get('/bilan', getBilanCantine);

module.exports = router;
