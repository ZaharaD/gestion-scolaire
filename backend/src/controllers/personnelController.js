const prisma = require('../config/prisma');

// Personnel
const getPersonnel = async (req, res) => {
  try {
    const { etablissementId, fonction, archived } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (fonction) where.fonction = fonction;
    if (archived !== undefined) where.archived = archived === 'true';

    const personnel = await prisma.personnel.findMany({
      where,
      include: {
        etablissement: true,
        contrats: {
          where: { actif: true },
          include: {
            _count: {
              select: { periodesPaie: true }
            }
          }
        },
        paiementsSalaires: {
          orderBy: { datePaiement: 'desc' },
          take: 5
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json(personnel);
  } catch (error) {
    console.error('Get personnel error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du personnel' });
  }
};

const createPersonnel = async (req, res) => {
  try {
    const { matricule, nom, prenom, fonction, telephone, email, adresse, dateRecrutement, etablissementId } = req.body;

    const personnel = await prisma.personnel.create({
      data: {
        matricule,
        nom,
        prenom,
        fonction,
        telephone,
        email,
        adresse,
        dateRecrutement: dateRecrutement ? new Date(dateRecrutement) : null,
        etablissementId: parseInt(etablissementId)
      },
      include: { etablissement: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'personnel',
        recordId: personnel.id,
        details: `Création personnel: ${nom} ${prenom} - ${fonction}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(personnel);
  } catch (error) {
    console.error('Create personnel error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du personnel' });
  }
};

const updatePersonnel = async (req, res) => {
  try {
    const { id } = req.params;
    const { matricule, nom, prenom, fonction, telephone, email, adresse, dateRecrutement, archived } = req.body;

    const personnel = await prisma.personnel.update({
      where: { id: parseInt(id) },
      data: {
        matricule,
        nom,
        prenom,
        fonction,
        telephone,
        email,
        adresse,
        dateRecrutement: dateRecrutement ? new Date(dateRecrutement) : undefined,
        archived
      },
      include: { etablissement: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'personnel',
        recordId: personnel.id,
        details: `Modification personnel: ${nom} ${prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(personnel);
  } catch (error) {
    console.error('Update personnel error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du personnel' });
  }
};

// Contrats
const getContrats = async (req, res) => {
  try {
    const { personnelId, etablissementId, actif } = req.query;
    const where = {};
    if (personnelId) where.personnelId = parseInt(personnelId);
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (actif !== undefined) where.actif = actif === 'true';

    const contrats = await prisma.contrat.findMany({
      where,
      include: {
        personnel: {
          select: { id: true, nom: true, prenom: true, fonction: true }
        },
        etablissement: true,
        periodesPaie: {
          include: {
            _count: {
              select: { paiementsSalaires: true }
            }
          }
        }
      },
      orderBy: { dateDebut: 'desc' }
    });

    res.json(contrats);
  } catch (error) {
    console.error('Get contrats error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des contrats' });
  }
};

const createContrat = async (req, res) => {
  try {
    const { personnelId, typeContrat, salaireBase, dateDebut, dateFin, etablissementId } = req.body;

    const contrat = await prisma.contrat.create({
      data: {
        personnelId: parseInt(personnelId),
        typeContrat,
        salaireBase: parseFloat(salaireBase),
        dateDebut: new Date(dateDebut),
        dateFin: dateFin ? new Date(dateFin) : null,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        personnel: {
          select: { nom: true, prenom: true }
        },
        etablissement: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'contrats',
        recordId: contrat.id,
        details: `Création contrat: ${typeContrat} - ${salaireBase}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(contrat);
  } catch (error) {
    console.error('Create contrat error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du contrat' });
  }
};

const updateContrat = async (req, res) => {
  try {
    const { id } = req.params;
    const { typeContrat, salaireBase, dateDebut, dateFin, actif } = req.body;

    const contrat = await prisma.contrat.update({
      where: { id: parseInt(id) },
      data: {
        typeContrat,
        salaireBase: parseFloat(salaireBase),
        dateDebut: dateDebut ? new Date(dateDebut) : undefined,
        dateFin: dateFin ? new Date(dateFin) : null,
        actif
      },
      include: {
        personnel: {
          select: { nom: true, prenom: true }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'contrats',
        recordId: contrat.id,
        details: `Modification contrat`,
        ipAddress: req.ip
      }
    });

    res.json(contrat);
  } catch (error) {
    console.error('Update contrat error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du contrat' });
  }
};

// Périodes de paie
const getPeriodesPaie = async (req, res) => {
  try {
    const { contratId, etablissementId, statut } = req.query;
    const where = {};
    if (contratId) where.contratId = parseInt(contratId);
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (statut) where.statut = statut;

    const periodes = await prisma.periodePaie.findMany({
      where,
      include: {
        contrat: {
          include: {
            personnel: {
              select: { nom: true, prenom: true, fonction: true }
            }
          }
        },
        etablissement: true,
        paiementsSalaires: true
      },
      orderBy: { dateDebut: 'desc' }
    });

    res.json(periodes);
  } catch (error) {
    console.error('Get periodes paie error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des périodes de paie' });
  }
};

const createPeriodePaie = async (req, res) => {
  try {
    const { contratId, libelle, dateDebut, dateFin, montantDu, etablissementId } = req.body;

    const periode = await prisma.periodePaie.create({
      data: {
        contratId: parseInt(contratId),
        libelle,
        dateDebut: new Date(dateDebut),
        dateFin: new Date(dateFin),
        montantDu: parseFloat(montantDu),
        solde: parseFloat(montantDu),
        etablissementId: parseInt(etablissementId)
      },
      include: {
        contrat: {
          include: {
            personnel: {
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
        table: 'periodes_paie',
        recordId: periode.id,
        details: `Création période de paie: ${libelle} - ${montantDu}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(periode);
  } catch (error) {
    console.error('Create periode paie error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la période de paie' });
  }
};

// Paiements de salaires
const getPaiementsSalaires = async (req, res) => {
  try {
    const { periodePaieId, personnelId, etablissementId } = req.query;
    const where = {};
    if (periodePaieId) where.periodePaieId = parseInt(periodePaieId);
    if (personnelId) where.personnelId = parseInt(personnelId);
    if (etablissementId) where.etablissementId = parseInt(etablissementId);

    const paiements = await prisma.paiementSalaire.findMany({
      where,
      include: {
        periodePaie: {
          include: {
            contrat: {
              include: {
                personnel: {
                  select: { nom: true, prenom: true, fonction: true }
                }
              }
            }
          }
        },
        personnel: {
          select: { nom: true, prenom: true }
        },
        etablissement: true
      },
      orderBy: { datePaiement: 'desc' }
    });

    res.json(paiements);
  } catch (error) {
    console.error('Get paiements salaires error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des paiements de salaires' });
  }
};

const createPaiementSalaire = async (req, res) => {
  try {
    const { periodePaieId, personnelId, montant, modePaiement, reference, etablissementId } = req.body;

    // Get periode
    const periode = await prisma.periodePaie.findUnique({
      where: { id: parseInt(periodePaieId) }
    });

    if (!periode) {
      return res.status(404).json({ error: 'Période de paie non trouvée' });
    }

    const paiement = await prisma.paiementSalaire.create({
      data: {
        periodePaieId: parseInt(periodePaieId),
        personnelId: parseInt(personnelId),
        montant: parseFloat(montant),
        modePaiement,
        reference,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        periodePaie: true,
        personnel: {
          select: { nom: true, prenom: true }
        }
      }
    });

    // Update periode
    const nouveauMontantPaye = periode.montantPaye + parseFloat(montant);
    const nouveauSolde = periode.solde - parseFloat(montant);
    const statut = nouveauSolde <= 0 ? 'paye' : (nouveauMontantPaye > 0 ? 'partiel' : 'impaye');

    await prisma.periodePaie.update({
      where: { id: parseInt(periodePaieId) },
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
        table: 'paiements_salaires',
        recordId: paiement.id,
        details: `Paiement salaire: ${montant} ${modePaiement}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(paiement);
  } catch (error) {
    console.error('Create paiement salaire error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du paiement de salaire' });
  }
};

// Bilan salaires
const getBilanSalaires = async (req, res) => {
  try {
    const { etablissementId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);

    // Total salaires dus
    const totalDu = await prisma.periodePaie.aggregate({
      where,
      _sum: { montantDu: true }
    });

    // Total salaires payés
    const totalPaye = await prisma.paiementSalaire.aggregate({
      where,
      _sum: { montant: true }
    });

    // Total impayés
    const totalImpayes = await prisma.periodePaie.aggregate({
      where: { ...where, statut: { in: ['impaye', 'partiel'] } },
      _sum: { solde: true }
    });

    // Nombre de périodes par statut
    const periodesParStatut = await prisma.periodePaie.groupBy({
      by: ['statut'],
      where,
      _count: true,
      _sum: { montantDu: true, solde: true }
    });

    res.json({
      totalDu: totalDu._sum.montantDu || 0,
      totalPaye: totalPaye._sum.montant || 0,
      totalImpayes: totalImpayes._sum.solde || 0,
      periodesParStatut
    });
  } catch (error) {
    console.error('Get bilan salaires error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du bilan des salaires' });
  }
};

module.exports = {
  getPersonnel,
  createPersonnel,
  updatePersonnel,
  getContrats,
  createContrat,
  updateContrat,
  getPeriodesPaie,
  createPeriodePaie,
  getPaiementsSalaires,
  createPaiementSalaire,
  getBilanSalaires
};
