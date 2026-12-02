const prisma = require('../config/prisma');

const getAbonnements = async (req, res) => {
  try {
    const { etablissementId, eleveId, actif } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (eleveId) where.eleveId = parseInt(eleveId);
    if (actif !== undefined) where.actif = actif === 'true';

    const abonnements = await prisma.abonnementCantine.findMany({
      where,
      include: {
        eleve: {
          select: { id: true, nom: true, prenom: true, matricule: true }
        },
        etablissement: true,
        paiementsCantine: true
      },
      orderBy: { dateDebut: 'desc' }
    });

    res.json(abonnements);
  } catch (error) {
    console.error('Get abonnements error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des abonnements' });
  }
};

const createAbonnement = async (req, res) => {
  try {
    const { eleveId, periode, tarif, dateDebut, dateFin, etablissementId } = req.body;

    const abonnement = await prisma.abonnementCantine.create({
      data: {
        eleveId: parseInt(eleveId),
        periode,
        tarif: parseFloat(tarif),
        dateDebut: new Date(dateDebut),
        dateFin: dateFin ? new Date(dateFin) : null,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        },
        etablissement: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'abonnements_cantine',
        recordId: abonnement.id,
        details: `Création abonnement cantine: ${periode} - ${tarif}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(abonnement);
  } catch (error) {
    console.error('Create abonnement error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'abonnement' });
  }
};

const getPaiementsCantine = async (req, res) => {
  try {
    const { abonnementId, etablissementId } = req.query;
    const where = {};
    if (abonnementId) where.abonnementId = parseInt(abonnementId);
    if (etablissementId) where.etablissementId = parseInt(etablissementId);

    const paiements = await prisma.paiementCantine.findMany({
      where,
      include: {
        abonnement: {
          include: {
            eleve: {
              select: { nom: true, prenom: true }
            }
          }
        },
        etablissement: true
      },
      orderBy: { datePaiement: 'desc' }
    });

    res.json(paiements);
  } catch (error) {
    console.error('Get paiements cantine error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements cantine' });
  }
};

const createPaiementCantine = async (req, res) => {
  try {
    const { abonnementId, montant, modePaiement, reference, etablissementId } = req.body;

    const paiement = await prisma.paiementCantine.create({
      data: {
        abonnementId: parseInt(abonnementId),
        montant: parseFloat(montant),
        modePaiement,
        reference,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        abonnement: {
          include: {
            eleve: {
              select: { nom: true, prenom: true }
            }
          }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'paiements_cantine',
        recordId: paiement.id,
        details: `Paiement cantine: ${montant} ${modePaiement}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(paiement);
  } catch (error) {
    console.error('Create paiement cantine error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du paiement cantine' });
  }
};

const getBilanCantine = async (req, res) => {
  try {
    const { etablissementId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);

    // Total recettes
    const totalRecettes = await prisma.paiementCantine.aggregate({
      where,
      _sum: { montant: true }
    });

    // Total abonnements actifs
    const totalAbonnements = await prisma.abonnementCantine.aggregate({
      where: { ...where, actif: true },
      _sum: { tarif: true },
      _count: true
    });

    // Nombre d'abonnements par période
    const abonnementsParPeriode = await prisma.abonnementCantine.groupBy({
      by: ['periode'],
      where,
      _count: true,
      _sum: { tarif: true }
    });

    res.json({
      totalRecettes: totalRecettes._sum.montant || 0,
      totalAbonnements: totalAbonnements._sum.tarif || 0,
      nombreAbonnements: totalAbonnements._count || 0,
      abonnementsParPeriode
    });
  } catch (error) {
    console.error('Get bilan cantine error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du bilan cantine' });
  }
};

module.exports = {
  getAbonnements,
  createAbonnement,
  getPaiementsCantine,
  createPaiementCantine,
  getBilanCantine
};
