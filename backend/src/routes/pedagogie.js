const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { isAdmin, isAdminOrPedagogique } = require('../middleware/roleCheck');
const {
  getEvaluations,
  createEvaluation,
  getNotes,
  createNote,
  updateNote,
  getAbsences,
  createAbsence,
  getAppreciations,
  createAppreciation,
  getBulletins,
  generateBulletin,
  validerBulletin
} = require('../controllers/pedagogieController');

// Évaluations
router.get('/evaluations', auth, isAdminOrPedagogique, getEvaluations);
router.post('/evaluations', auth, isAdminOrPedagogique, createEvaluation);

// Notes
router.get('/notes', auth, isAdminOrPedagogique, getNotes);
router.post('/notes', auth, isAdminOrPedagogique, createNote);
router.put('/notes/:id', auth, isAdminOrPedagogique, updateNote);

// Absences
router.get('/absences', auth, isAdminOrPedagogique, getAbsences);
router.post('/absences', auth, isAdminOrPedagogique, createAbsence);

// Appréciations
router.get('/appreciations', auth, isAdminOrPedagogique, getAppreciations);
router.post('/appreciations', auth, isAdminOrPedagogique, createAppreciation);

// Bulletins
router.get('/bulletins', auth, isAdminOrPedagogique, getBulletins);
router.post('/bulletins/generate', auth, isAdminOrPedagogique, generateBulletin);
router.put('/bulletins/:id/valider', auth, isAdmin, validerBulletin);

module.exports = router;
