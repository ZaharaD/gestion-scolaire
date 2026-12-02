const prisma = require('../config/prisma');

// Types de frais
const getTypesFrais = async (req, res) => {
  try {
    const { etablissementId } = req.query;
    const where = etablissementId ? { etablissementId: parseInt(etablissementId) } : {};

    const typesFrais = await prisma.typeFrais.findMany({
      where,
      include: {
        etablissement: true,
        _count: {
          select: { tarifs: true }
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json(typesFrais);
  } catch (error) {
    console.error('Get types frais error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des types de frais' });
  }
};

const createTypeFrais = async (req, res) => {
  try {
    const { nom, description, etablissementId } = req.body;

    const typeFrais = await prisma.typeFrais.create({
      data: {
        nom,
        description,
        etablissementId: parseInt(etablissementId)
      },
      include: { etablissement: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'types_frais',
        recordId: typeFrais.id,
        details: `Création type frais: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(typeFrais);
  } catch (error) {
    console.error('Create type frais error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du type de frais' });
  }
};

// Tarifs
const getTarifs = async (req, res) => {
  try {
    const { etablissementId, anneeScolaireId, classeId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (classeId) where.classeId = parseInt(classeId);

    const tarifs = await prisma.tarif.findMany({
      where,
      include: {
        typeFrais: true,
        classe: true,
        anneeScolaire: true,
        etablissement: true
      },
      orderBy: [{ typeFrais: { nom: 'asc' } }, { classe: { nom: 'asc' } }]
    });

    res.json(tarifs);
  } catch (error) {
    console.error('Get tarifs error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des tarifs' });
  }
};

const createTarif = async (req, res) => {
  try {
    const { typeFraisId, classeId, anneeScolaireId, montant, etablissementId } = req.body;

    const tarif = await prisma.tarif.create({
      data: {
        typeFraisId: parseInt(typeFraisId),
        classeId: classeId ? parseInt(classeId) : null,
        anneeScolaireId: parseInt(anneeScolaireId),
        montant: parseFloat(montant),
        etablissementId: parseInt(etablissementId)
      },
      include: {
        typeFrais: true,
        classe: true,
        anneeScolaire: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'tarifs',
        recordId: tarif.id,
        details: `Création tarif: ${tarif.typeFrais.nom} - ${montant}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(tarif);
  } catch (error) {
    console.error('Create tarif error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du tarif' });
  }
};

// Factures
const getFactures = async (req, res) => {
  try {
    const { etablissementId, statut } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (statut) where.statut = statut;

    const factures = await prisma.facture.findMany({
      where,
      include: {
        inscription: {
          include: {
            eleve: {
              select: { nom: true, prenom: true, matricule: true }
            },
            classe: {
              select: { nom: true }
            },
            anneeScolaire: {
              select: { libelle: true }
            }
          }
        },
        etablissement: true,
        tarif: true,
        paiements: true,
        _count: {
          select: { paiements: true }
        }
      },
      orderBy: { dateEmission: 'desc' }
    });

    res.json(factures);
  } catch (error) {
    console.error('Get factures error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des factures' });
  }
};

const createFacture = async (req, res) => {
  try {
    const { inscriptionId, tarifId, montantTotal, etablissementId } = req.body;

    // Generate invoice number
    const lastFacture = await prisma.facture.findFirst({
      where: { etablissementId: parseInt(etablissementId) },
      orderBy: { id: 'desc' }
    });
    const numero = `FAC-${new Date().getFullYear()}-${String((lastFacture?.id || 0) + 1).padStart(4, '0')}`;

    const facture = await prisma.facture.create({
      data: {
        numero,
        inscriptionId: parseInt(inscriptionId),
        tarifId: tarifId ? parseInt(tarifId) : null,
        montantTotal: parseFloat(montantTotal),
        solde: parseFloat(montantTotal),
        etablissementId: parseInt(etablissementId)
      },
      include: {
        inscription: {
          include: {
            eleve: true,
            classe: true
          }
        },
        etablissement: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'factures',
        recordId: facture.id,
        details: `Création facture: ${numero}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(facture);
  } catch (error) {
    console.error('Create facture error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la facture' });
  }
};

// Paiements
const getPaiements = async (req, res) => {
  try {
    const { etablissementId, factureId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (factureId) where.factureId = parseInt(factureId);

    const paiements = await prisma.paiement.findMany({
      where,
      include: {
        facture: {
          include: {
            inscription: {
              include: {
                eleve: {
                  select: { nom: true, prenom: true, matricule: true }
                }
              }
            }
          }
        },
        etablissement: true
      },
      orderBy: { datePaiement: 'desc' }
    });

    res.json(paiements);
  } catch (error) {
    console.error('Get paiements error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements' });
  }
};

const createPaiement = async (req, res) => {
  try {
    const { factureId, montant, modePaiement, reference, etablissementId } = req.body;

    // Get invoice
    const facture = await prisma.facture.findUnique({
      where: { id: parseInt(factureId) }
    });

    if (!facture) {
      return res.status(404).json({ error: 'Facture non trouvée' });
    }

    // Generate receipt number
    const lastPaiement = await prisma.paiement.findFirst({
      where: { etablissementId: parseInt(etablissementId) },
      orderBy: { id: 'desc' }
    });
    const numeroRecu = `REC-${new Date().getFullYear()}-${String((lastPaiement?.id || 0) + 1).padStart(4, '0')}`;

    const paiement = await prisma.paiement.create({
      data: {
        factureId: parseInt(factureId),
        montant: parseFloat(montant),
        modePaiement,
        reference,
        numeroRecu,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        facture: true,
        etablissement: true
      }
    });

    // Update invoice
    const nouveauMontantPaye = facture.montantPaye + parseFloat(montant);
    const nouveauSolde = facture.solde - parseFloat(montant);
    const statut = nouveauSolde <= 0 ? 'paye' : (nouveauMontantPaye > 0 ? 'partiel' : 'impaye');

    await prisma.facture.update({
      where: { id: parseInt(factureId) },
      data: {
        montantPaye: nouveauMontantPaye,
        solde: Math.max(0, nouveauSolde),
        statut
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'paiements',
        recordId: paiement.id,
        details: `Paiement: ${numeroRecu} - ${montant} ${modePaiement}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(paiement);
  } catch (error) {
    console.error('Create paiement error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du paiement' });
  }
};

// Bilan financier
const getBilan = async (req, res) => {
  try {
    const { etablissementId, anneeScolaireId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);

    // Total recettes encaissées
    const totalRecettes = await prisma.paiement.aggregate({
      where,
      _sum: { montant: true }
    });

    // Total factures émises
    const totalFactures = await prisma.facture.aggregate({
      where,
      _sum: { montantTotal: true }
    });

    // Total impayés
    const totalImpayes = await prisma.facture.aggregate({
      where: { ...where, statut: { in: ['impaye', 'partiel'] } },
      _sum: { solde: true }
    });

    // Nombre de factures par statut
    const facturesParStatut = await prisma.facture.groupBy({
      by: ['statut'],
      where,
      _count: true,
      _sum: { montantTotal: true, solde: true }
    });

    res.json({
      totalRecettes: totalRecettes._sum.montant || 0,
      totalFactures: totalFactures._sum.montantTotal || 0,
      totalImpayes: totalImpayes._sum.solde || 0,
      facturesParStatut
    });
  } catch (error) {
    console.error('Get bilan error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du bilan' });
  }
};

module.exports = {
  getTypesFrais,
  createTypeFrais,
  getTarifs,
  createTarif,
  getFactures,
  createFacture,
  getPaiements,
  createPaiement,
  getBilan
};
