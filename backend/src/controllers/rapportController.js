const prisma = require('../config/prisma');

const getRapportEleves = async (req, res) => {
  try {
    const { etablissementId, classeId, anneeScolaireId } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);

    const eleves = await prisma.eleve.findMany({
      where,
      include: {
        etablissement: true,
        inscriptions: {
          include: {
            classe: true,
            anneeScolaire: true
          }
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json({
      title: 'Rapport Élèves',
      data: eleves,
      total: eleves.length,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get rapport eleves error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport' });
  }
};

const getRapportFinances = async (req, res) => {
  try {
    const { etablissementId, dateDebut, dateFin } = req.query;
    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (dateDebut) where.datePaiement = { ...where.datePaiement, gte: new Date(dateDebut) };
    if (dateFin) where.datePaiement = { ...where.datePaiement, lte: new Date(dateFin) };

    const factures = await prisma.facture.findMany({
      where: { etablissementId: etablissementId ? parseInt(etablissementId) : undefined },
      include: {
        inscription: {
          include: {
            eleve: true,
            classe: true
          }
        }
      },
      orderBy: { dateFacture: 'desc' }
    });

    const paiements = await prisma.paiement.findMany({
      where: { etablissementId: etablissementId ? parseInt(etablissementId) : undefined },
      include: {
        facture: {
          include: {
            inscription: {
              include: {
                eleve: true
              }
            }
          }
        }
      },
      orderBy: { datePaiement: 'desc' }
    });

    const totalRecettes = paiements.reduce((sum, p) => sum + p.montant, 0);
    const totalFactures = factures.reduce((sum, f) => sum + f.montantTotal, 0);
    const totalImpayes = factures.reduce((sum, f) => sum + f.solde, 0);

    res.json({
      title: 'Rapport Financier',
      summary: {
        totalRecettes,
        totalFactures,
        totalImpayes,
        nombreFactures: factures.length,
        nombrePaiements: paiements.length
      },
      factures,
      paiements,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get rapport finances error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport' });
  }
};

const getRapportPeda = async (req, res) => {
  try {
    const { classeId, anneeScolaireId, periode } = req.query;
    const where = {};
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (periode) where.periode = periode;

    const notes = await prisma.note.findMany({
      where,
      include: {
        evaluation: {
          include: {
            classe: true
          }
        },
        eleve: true
      },
      orderBy: [{ evaluation: { dateEvaluation: 'desc' } }, { eleve: { nom: 'asc' } }]
    });

    const bulletins = await prisma.bulletin.findMany({
      where: {
        classeId: classeId ? parseInt(classeId) : undefined,
        anneeScolaireId: anneeScolaireId ? parseInt(anneeScolaireId) : undefined,
        periode
      },
      include: {
        eleve: true,
        classe: true,
        anneeScolaire: true
      }
    });

    res.json({
      title: 'Rapport Pédagogique',
      summary: {
        totalNotes: notes.length,
        totalBulletins: bulletins.length,
        moyenneGenerale: notes.length > 0 ? notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length : 0
      },
      notes,
      bulletins,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get rapport peda error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport' });
  }
};

const getRapportPresence = async (req, res) => {
  try {
    const { classeId, anneeScolaireId, dateDebut, dateFin } = req.query;
    const where = {};
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (dateDebut) where.date = { ...where.date, gte: new Date(dateDebut) };
    if (dateFin) where.date = { ...where.date, lte: new Date(dateFin) };

    const absences = await prisma.absence.findMany({
      where,
      include: {
        eleve: true,
        classe: true
      },
      orderBy: { date: 'desc' }
    });

    const totalAbsences = absences.filter(a => a.type === 'absence').length;
    const totalRetards = absences.filter(a => a.type === 'retard').length;
    const totalJustifiees = absences.filter(a => a.justifie).length;

    res.json({
      title: 'Rapport Présence',
      summary: {
        totalAbsences,
        totalRetards,
        totalJustifiees,
        totalEnregistrements: absences.length
      },
      absences,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get rapport presence error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport' });
  }
};

module.exports = {
  getRapportEleves,
  getRapportFinances,
  getRapportPeda,
  getRapportPresence
};
