const prisma = require('../config/prisma');
const bcrypt = require('bcrypt');

const getUsers = async (req, res) => {
  try {
    const { etablissementId, role } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (role) where.role = role;

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        etablissementId: true,
        etablissement: {
          select: { nom: true }
        },
        userClasses: {
          include: {
            classe: {
              select: { nom: true }
            }
          }
        },
        createdAt: true
      },
      orderBy: { nom: 'asc' }
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' });
  }
};

const createUser = async (req, res) => {
  try {
    const { nom, prenom, email, password, role, etablissementId } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nom,
        prenom,
        email,
        password: hashedPassword,
        role,
        etablissementId: etablissementId ? parseInt(etablissementId) : null
      },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        etablissementId: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'users',
        recordId: user.id,
        details: `Création utilisateur: ${nom} ${prenom} - ${role}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(user);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'utilisateur' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prenom, email, role, etablissementId } = req.body;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        nom,
        prenom,
        email,
        role,
        etablissementId: etablissementId ? parseInt(etablissementId) : null
      },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        etablissementId: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'users',
        recordId: user.id,
        details: `Modification utilisateur: ${nom} ${prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'utilisateur' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { password: hashedPassword },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'users',
        recordId: user.id,
        details: `Réinitialisation mot de passe: ${user.nom} ${user.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Mot de passe réinitialisé' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Erreur lors de la réinitialisation du mot de passe' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: { nom: true, prenom: true }
    });

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'delete',
        table: 'users',
        recordId: parseInt(id),
        details: `Suppression utilisateur: ${user.nom} ${user.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'utilisateur' });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  resetPassword,
  deleteUser
};
