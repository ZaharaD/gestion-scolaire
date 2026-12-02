const prisma = require('../config/prisma');

const getInscriptions = async (req, res) => {
  try {
    const { etablissementId, classeId, anneeScolaireId, statut } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (statut) where.statut = statut;

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true }
      });
      where.classeId = { in: userClasses.map(uc => uc.classeId) };
    }

    const inscriptions = await prisma.inscription.findMany({
      where,
      include: {
        eleve: {
          select: { id: true, nom: true, prenom: true, matricule: true }
        },
        classe: {
          include: {
            etablissement: true
          }
        },
        anneeScolaire: true,
        tarif: true,
        factures: true
      },
      orderBy: { dateInscription: 'desc' }
    });

    res.json(inscriptions);
  } catch (error) {
    console.error('Get inscriptions error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des inscriptions' });
  }
};

const createInscription = async (req, res) => {
  try {
    const { eleveId, classeId, anneeScolaireId, tarifId, etablissementId } = req.body;

    const inscription = await prisma.inscription.create({
      data: {
        eleveId: parseInt(eleveId),
        classeId: parseInt(classeId),
        anneeScolaireId: parseInt(anneeScolaireId),
        tarifId: tarifId ? parseInt(tarifId) : null,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        },
        classe: true,
        anneeScolaire: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'inscriptions',
        recordId: inscription.id,
        details: `Inscription: ${inscription.eleve.nom} ${inscription.eleve.prenom} - ${inscription.classe.nom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(inscription);
  } catch (error) {
    console.error('Create inscription error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'inscription' });
  }
};

const updateInscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { classeId, statut, tarifId } = req.body;

    const inscription = await prisma.inscription.update({
      where: { id: parseInt(id) },
      data: {
        classeId: classeId ? parseInt(classeId) : undefined,
        statut,
        tarifId: tarifId ? parseInt(tarifId) : null
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        },
        classe: true,
        anneeScolaire: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'inscriptions',
        recordId: inscription.id,
        details: `Modification inscription: ${inscription.eleve.nom} ${inscription.eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(inscription);
  } catch (error) {
    console.error('Update inscription error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'inscription' });
  }
};

const deleteInscription = async (req, res) => {
  try {
    const { id } = req.params;

    const inscription = await prisma.inscription.findUnique({
      where: { id: parseInt(id) },
      include: { eleve: true }
    });

    await prisma.inscription.delete({
      where: { id: parseInt(id) }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'delete',
        table: 'inscriptions',
        recordId: parseInt(id),
        details: `Suppression inscription: ${inscription.eleve.nom} ${inscription.eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json({ message: 'Inscription supprimée' });
  } catch (error) {
    console.error('Delete inscription error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'inscription' });
  }
};

module.exports = {
  getInscriptions,
  createInscription,
  updateInscription,
  deleteInscription
};
