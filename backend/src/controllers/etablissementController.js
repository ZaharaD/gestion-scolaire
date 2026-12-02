const prisma = require('../config/prisma');

const getAll = async (req, res) => {
  try {
    const etablissements = await prisma.etablissement.findMany({
      include: {
        _count: {
          select: {
            classes: true,
            eleves: true,
            personnel: true
          }
        }
      },
      orderBy: { nom: 'asc' }
    });
    res.json(etablissements);
  } catch (error) {
    console.error('Get etablissements error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des établissements' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const etablissement = await prisma.etablissement.findUnique({
      where: { id: parseInt(id) },
      include: {
        classes: {
          include: {
            anneeScolaire: true,
            _count: {
              select: { eleves: true }
            }
          }
        },
        anneesScolaires: true
      }
    });

    if (!etablissement) {
      return res.status(404).json({ error: 'Établissement non trouvé' });
    }

    res.json(etablissement);
  } catch (error) {
    console.error('Get etablissement error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'établissement' });
  }
};

const create = async (req, res) => {
  try {
    const { nom, type, adresse, telephone, email } = req.body;

    const etablissement = await prisma.etablissement.create({
      data: {
        nom,
        type,
        adresse,
        telephone,
        email
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'etablissements',
        recordId: etablissement.id,
        details: `Création établissement: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(etablissement);
  } catch (error) {
    console.error('Create etablissement error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'établissement' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, type, adresse, telephone, email, actif } = req.body;

    const etablissement = await prisma.etablissement.update({
      where: { id: parseInt(id) },
      data: {
        nom,
        type,
        adresse,
        telephone,
        email,
        actif
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'etablissements',
        recordId: etablissement.id,
        details: `Modification établissement: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.json(etablissement);
  } catch (error) {
    console.error('Update etablissement error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'établissement' });
  }
};

module.exports = { getAll, getById, create, update };
