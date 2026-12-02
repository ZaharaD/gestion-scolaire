const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getTypesFrais,
  createTypeFrais,
  getTarifs,
  createTarif,
  getFactures,
  createFacture,
  getPaiements,
  createPaiement,
  getBilan
} = require('../controllers/financeController');

router.use(auth, isAdmin);

// Types de frais
router.get('/types-frais', getTypesFrais);
router.post('/types-frais', createTypeFrais);

// Tarifs
router.get('/tarifs', getTarifs);
router.post('/tarifs', createTarif);

// Factures
router.get('/factures', getFactures);
router.post('/factures', createFacture);

// Paiements
router.get('/paiements', getPaiements);
router.post('/paiements', createPaiement);

// Bilan
router.get('/bilan', getBilan);

module.exports = router;
