const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getPersonnel,
  createPersonnel,
  updatePersonnel,
  getContrats,
  createContrat,
  updateContrat,
  getPeriodesPaie,
  createPeriodePaie,
  getPaiementsSalaires,
  createPaiementSalaire,
  getBilanSalaires
} = require('../controllers/personnelController');

router.use(auth, isAdmin);

// Personnel
router.get('/', getPersonnel);
router.post('/', createPersonnel);
router.put('/:id', updatePersonnel);

// Contrats
router.get('/contrats', getContrats);
router.post('/contrats', createContrat);
router.put('/contrats/:id', updateContrat);

// Périodes de paie
router.get('/periodes-paie', getPeriodesPaie);
router.post('/periodes-paie', createPeriodePaie);

// Paiements de salaires
router.get('/paiements-salaires', getPaiementsSalaires);
router.post('/paiements-salaires', createPaiementSalaire);

// Bilan
router.get('/bilan', getBilanSalaires);

module.exports = router;
