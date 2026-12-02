const prisma = require('../config/prisma');

const getAnneesScolaires = async (req, res) => {
  try {
    const { etablissementId, actif } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (actif !== undefined) where.actif = actif === 'true';

    const annees = await prisma.anneeScolaire.findMany({
      where,
      include: {
        etablissement: true,
        _count: {
          select: {
            classes: true,
            inscriptions: true
          }
        }
      },
      orderBy: { debut: 'desc' }
    });

    res.json(annees);
  } catch (error) {
    console.error('Get annees scolaires error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des années scolaires' });
  }
};

const createAnneeScolaire = async (req, res) => {
  try {
    const { libelle, debut, fin, etablissementId } = req.body;

    const annee = await prisma.anneeScolaire.create({
      data: {
        libelle,
        debut: new Date(debut),
        fin: new Date(fin),
        etablissementId: parseInt(etablissementId)
      },
      include: { etablissement: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'annees_scolaires',
        recordId: annee.id,
        details: `Création année scolaire: ${libelle}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(annee);
  } catch (error) {
    console.error('Create annee scolaire error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'année scolaire' });
  }
};

const updateAnneeScolaire = async (req, res) => {
  try {
    const { id } = req.params;
    const { libelle, debut, fin, actif } = req.body;

    const annee = await prisma.anneeScolaire.update({
      where: { id: parseInt(id) },
      data: {
        libelle,
        debut: debut ? new Date(debut) : undefined,
        fin: fin ? new Date(fin) : undefined,
        actif
      },
      include: { etablissement: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'annees_scolaires',
        recordId: annee.id,
        details: `Modification année scolaire: ${libelle}`,
        ipAddress: req.ip
      }
    });

    res.json(annee);
  } catch (error) {
    console.error('Update annee scolaire error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'année scolaire' });
  }
};

module.exports = {
  getAnneesScolaires,
  createAnneeScolaire,
  updateAnneeScolaire
};
