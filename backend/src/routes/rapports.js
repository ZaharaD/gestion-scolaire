const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin, isAdminOrPedagogique } = require('../middleware/roleCheck');
const {
  getRapportEleves,
  getRapportFinances,
  getRapportPeda,
  getRapportPresence
} = require('../controllers/rapportController');

router.use(auth);

router.get('/eleves', isAdminOrPedagogique, getRapportEleves);
router.get('/finances', isAdmin, getRapportFinances);
router.get('/pedagogie', isAdminOrPedagogique, getRapportPeda);
router.get('/presence', isAdminOrPedagogique, getRapportPresence);

module.exports = router;
