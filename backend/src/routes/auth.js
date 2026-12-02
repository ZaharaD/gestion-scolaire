
const express = require('express');
const router = express.Router();

const {
  register,
  login,
  logout,
  getProfile
} = require('../controllers/authController');

const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');

// Connexion : accessible sans authentification
router.post('/login', login);

// Création d'un utilisateur : administrateur uniquement
router.post('/register', auth, isAdmin, register);

// Déconnexion : utilisateur connecté
router.post('/logout', auth, logout);

// Profil : utilisateur connecté
router.get('/profile', auth, getProfile);

module.exports = router;
