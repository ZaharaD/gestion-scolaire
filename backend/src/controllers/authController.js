
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

// INSCRIPTION
const register = async (req, res) => {
  try {
    const { nom, prenom, email, password, etablissementId } = req.body;

    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({
        error: 'Tous les champs obligatoires doivent être remplis.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: 'Le mot de passe doit contenir au moins 8 caractères.'
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        error: 'Cet email est déjà utilisé.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nom,
        prenom,
        email,
        password: hashedPassword,
        role: 'PEDAGOGIQUE',
        etablissementId: etablissementId || null
      },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        etablissementId: true,
        actif: true
      }
    });

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      error: 'Erreur lors de la création de l’utilisateur.'
    });
  }
};

// CONNEXION
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { etablissement: true }
    });

    if (!user || !user.actif) {
      return res.status(401).json({
        error: 'Identifiants invalides.'
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        error: 'Identifiants invalides.'
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    await prisma.journalAudit.create({
      data: {
        utilisateurId: user.id,
        action: 'login',
        table: 'users',
        recordId: user.id,
        ipAddress: req.ip
      }
    });

    res.json({
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        etablissement: user.etablissement,
        etablissementId: user.etablissementId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Erreur lors de la connexion.'
    });
  }
};

// DÉCONNEXION
const logout = async (req, res) => {
  try {
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'logout',
        table: 'users',
        recordId: req.user.id,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Erreur lors de la déconnexion.'
    });
  }
};

// PROFIL UTILISATEUR
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        actif: true,
        createdAt: true,
        updatedAt: true,
        etablissementId: true,
        etablissement: true,
        userClasses: {
          include: {
            classe: {
              include: {
                anneeScolaire: true,
                etablissement: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'Utilisateur introuvable.'
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération du profil.'
    });
  }
};

module.exports = { register, login, logout, getProfile };
