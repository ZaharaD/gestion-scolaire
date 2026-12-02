const prisma = require('../config/prisma');

// Évaluations
const getEvaluations = async (req, res) => {
  try {
    const { classeId, anneeScolaireId, periode } = req.query;
    const where = {};
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (periode) where.periode = periode;

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true }
      });
      where.classeId = { in: userClasses.map(uc => uc.classeId) };
    }

    const evaluations = await prisma.evaluation.findMany({
      where,
      include: {
        classe: {
          include: {
            etablissement: true
          }
        },
        anneeScolaire: true,
        auteur: {
          select: { id: true, nom: true, prenom: true }
        },
        _count: {
          select: { notes: true }
        }
      },
      orderBy: { dateEvaluation: 'desc' }
    });

    res.json(evaluations);
  } catch (error) {
    console.error('Get evaluations error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des évaluations' });
  }
};

const createEvaluation = async (req, res) => {
  try {
    const { titre, type, coefficient, dateEvaluation, periode, classeId, anneeScolaireId, etablissementId } = req.body;

    const evaluation = await prisma.evaluation.create({
      data: {
        titre,
        type,
        coefficient: parseFloat(coefficient) || 1,
        dateEvaluation: new Date(dateEvaluation),
        periode,
        classeId: parseInt(classeId),
        anneeScolaireId: parseInt(anneeScolaireId),
        etablissementId: parseInt(etablissementId),
        auteurId: req.user.id
      },
      include: {
        classe: true,
        anneeScolaire: true,
        auteur: {
          select: { id: true, nom: true, prenom: true }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'evaluations',
        recordId: evaluation.id,
        details: `Création évaluation: ${titre}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(evaluation);
  } catch (error) {
    console.error('Create evaluation error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'évaluation' });
  }
};

// Notes
const getNotes = async (req, res) => {
  try {
    const { evaluationId, eleveId, classeId, anneeScolaireId } = req.query;
    const where = {};
    if (evaluationId) where.evaluationId = parseInt(evaluationId);
    if (eleveId) where.eleveId = parseInt(eleveId);
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true }
      });
      where.classeId = { in: userClasses.map(uc => uc.classeId) };
    }

    const notes = await prisma.note.findMany({
      where,
      include: {
        evaluation: {
          include: {
            classe: true
          }
        },
        eleve: {
          select: { id: true, nom: true, prenom: true, matricule: true }
        },
        auteur: {
          select: { id: true, nom: true, prenom: true }
        }
      },
      orderBy: [{ evaluation: { dateEvaluation: 'desc' } }, { eleve: { nom: 'asc' } }]
    });

    res.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des notes' });
  }
};

const createNote = async (req, res) => {
  try {
    const { evaluationId, eleveId, valeur, observation, etablissementId, anneeScolaireId, classeId } = req.body;

    // Get evaluation to get classeId if not provided
    let finalClasseId = classeId;
    if (!finalClasseId) {
      const evaluation = await prisma.evaluation.findUnique({
        where: { id: parseInt(evaluationId) },
        select: { classeId: true, anneeScolaireId: true }
      });
      finalClasseId = evaluation.classeId;
    }

    const note = await prisma.note.create({
      data: {
        evaluationId: parseInt(evaluationId),
        eleveId: parseInt(eleveId),
        valeur: parseFloat(valeur),
        observation,
        auteurId: req.user.id,
        etablissementId: parseInt(etablissementId),
        anneeScolaireId: parseInt(anneeScolaireId),
        classeId: parseInt(finalClasseId)
      },
      include: {
        evaluation: true,
        eleve: {
          select: { nom: true, prenom: true }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'notes',
        recordId: note.id,
        details: `Saisie note: ${note.eleve.nom} ${note.eleve.prenom} - ${valeur}/20`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(note);
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Erreur lors de la saisie de la note' });
  }
};

const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { valeur, observation } = req.body;

    const note = await prisma.note.update({
      where: { id: parseInt(id) },
      data: {
        valeur: parseFloat(valeur),
        observation
      },
      include: {
        evaluation: true,
        eleve: {
          select: { nom: true, prenom: true }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'notes',
        recordId: note.id,
        details: `Modification note: ${note.eleve.nom} ${note.eleve.prenom} - ${valeur}/20`,
        ipAddress: req.ip
      }
    });

    res.json(note);
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de la note' });
  }
};

// Absences
const getAbsences = async (req, res) => {
  try {
    const { classeId, eleveId, anneeScolaireId, date } = req.query;
    const where = {};
    if (classeId) where.classeId = parseInt(classeId);
    if (eleveId) where.eleveId = parseInt(eleveId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (date) where.date = new Date(date);

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true, peutSaisirAbsences: true }
      });
      const canAccess = userClasses.some(uc => uc.peutSaisirAbsences);
      if (!canAccess) {
        return res.status(403).json({ error: 'Permission refusée pour les absences' });
      }
      where.classeId = { in: userClasses.map(uc => uc.classeId) };
    }

    const absences = await prisma.absence.findMany({
      where,
      include: {
        eleve: {
          select: { id: true, nom: true, prenom: true, matricule: true }
        },
        classe: true,
        auteur: {
          select: { id: true, nom: true, prenom: true }
        }
      },
      orderBy: { date: 'desc' }
    });

    res.json(absences);
  } catch (error) {
    console.error('Get absences error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des absences' });
  }
};

const createAbsence = async (req, res) => {
  try {
    const { eleveId, date, type, duree, motif, classeId, anneeScolaireId, etablissementId } = req.body;

    const absence = await prisma.absence.create({
      data: {
        eleveId: parseInt(eleveId),
        date: new Date(date),
        type,
        duree: duree ? parseInt(duree) : null,
        motif,
        auteurId: req.user.id,
        classeId: parseInt(classeId),
        anneeScolaireId: parseInt(anneeScolaireId),
        etablissementId: parseInt(etablissementId)
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        },
        classe: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'absences',
        recordId: absence.id,
        details: `Enregistrement ${type}: ${absence.eleve.nom} ${absence.eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(absence);
  } catch (error) {
    console.error('Create absence error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de l\'absence' });
  }
};

// Appréciations
const getAppreciations = async (req, res) => {
  try {
    const { eleveId, anneeScolaireId, periode } = req.query;
    const where = {};
    if (eleveId) where.eleveId = parseInt(eleveId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (periode) where.periode = periode;

    const appreciations = await prisma.appreciation.findMany({
      where,
      include: {
        eleve: {
          select: { id: true, nom: true, prenom: true }
        },
        auteur: {
          select: { id: true, nom: true, prenom: true }
        },
        anneeScolaire: true
      },
      orderBy: [{ anneeScolaire: { libelle: 'desc' } }, { periode: 'asc' }]
    });

    res.json(appreciations);
  } catch (error) {
    console.error('Get appreciations error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des appréciations' });
  }
};

const createAppreciation = async (req, res) => {
  try {
    const { eleveId, periode, contenu, anneeScolaireId, etablissementId, classeId } = req.body;

    const appreciation = await prisma.appreciation.create({
      data: {
        eleveId: parseInt(eleveId),
        periode,
        contenu,
        auteurId: req.user.id,
        anneeScolaireId: parseInt(anneeScolaireId),
        etablissementId: parseInt(etablissementId),
        classeId: classeId ? parseInt(classeId) : null
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        },
        anneeScolaire: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'appreciations',
        recordId: appreciation.id,
        details: `Création appréciation: ${appreciation.eleve.nom} ${appreciation.eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(appreciation);
  } catch (error) {
    console.error('Create appreciation error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'appréciation' });
  }
};

// Bulletins
const getBulletins = async (req, res) => {
  try {
    const { eleveId, classeId, anneeScolaireId, periode, statut } = req.query;
    const where = {};
    if (eleveId) where.eleveId = parseInt(eleveId);
    if (classeId) where.classeId = parseInt(classeId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);
    if (periode) where.periode = periode;
    if (statut) where.statut = statut;

    const bulletins = await prisma.bulletin.findMany({
      where,
      include: {
        eleve: {
          select: { id: true, nom: true, prenom: true, matricule: true }
        },
        classe: true,
        anneeScolaire: true
      },
      orderBy: [{ anneeScolaire: { libelle: 'desc' } }, { periode: 'asc' }]
    });

    res.json(bulletins);
  } catch (error) {
    console.error('Get bulletins error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des bulletins' });
  }
};

const generateBulletin = async (req, res) => {
  try {
    const { eleveId, classeId, anneeScolaireId, periode, etablissementId } = req.body;

    // Get all notes for the student in the period
    const notes = await prisma.note.findMany({
      where: {
        eleveId: parseInt(eleveId),
        anneeScolaireId: parseInt(anneeScolaireId),
        evaluation: {
          periode: periode
        }
      },
      include: {
        evaluation: {
          include: {
            type: true
          }
        }
      }
    });

    // Calculate average
    let totalNotes = 0;
    let totalCoefficients = 0;
    notes.forEach(note => {
      totalNotes += note.valeur * note.evaluation.coefficient;
      totalCoefficients += note.evaluation.coefficient;
    });
    const moyenneGenerale = totalCoefficients > 0 ? totalNotes / totalCoefficients : 0;

    // Get appreciation
    const appreciation = await prisma.appreciation.findFirst({
      where: {
        eleveId: parseInt(eleveId),
        anneeScolaireId: parseInt(anneeScolaireId),
        periode: periode
      }
    });

    // Get rank in class
    const allNotes = await prisma.note.groupBy({
      by: ['eleveId'],
      where: {
        anneeScolaireId: parseInt(anneeScolaireId),
        evaluation: {
          periode: periode,
          classeId: parseInt(classeId)
        }
      },
      _avg: { valeur: true }
    });

    const sorted = allNotes.sort((a, b) => (b._avg.valeur || 0) - (a._avg.valeur || 0));
    const rang = sorted.findIndex(item => item.eleveId === parseInt(eleveId)) + 1;

    // Check if bulletin exists
    const existingBulletin = await prisma.bulletin.findFirst({
      where: {
        eleveId: parseInt(eleveId),
        anneeScolaireId: parseInt(anneeScolaireId),
        periode: periode
      }
    });

    let bulletin;
    if (existingBulletin) {
      bulletin = await prisma.bulletin.update({
        where: { id: existingBulletin.id },
        data: {
          moyenneGenerale,
          rang,
          appreciationGenerale: appreciation?.contenu || null,
          statut: 'brouillon'
        },
        include: {
          eleve: {
            select: { nom: true, prenom: true }
          },
          classe: true,
          anneeScolaire: true
        }
      });
    } else {
      bulletin = await prisma.bulletin.create({
        data: {
          eleveId: parseInt(eleveId),
          classeId: parseInt(classeId),
          anneeScolaireId: parseInt(anneeScolaireId),
          periode,
          moyenneGenerale,
          rang,
          appreciationGenerale: appreciation?.contenu || null,
          statut: 'brouillon',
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
    }

    res.json(bulletin);
  } catch (error) {
    console.error('Generate bulletin error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du bulletin' });
  }
};

const validerBulletin = async (req, res) => {
  try {
    const { id } = req.params;

    const bulletin = await prisma.bulletin.update({
      where: { id: parseInt(id) },
      data: {
        statut: 'valide',
        dateValidation: new Date(),
        validateurId: req.user.id
      },
      include: {
        eleve: {
          select: { nom: true, prenom: true }
        }
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'bulletins',
        recordId: bulletin.id,
        details: `Validation bulletin: ${bulletin.eleve.nom} ${bulletin.eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(bulletin);
  } catch (error) {
    console.error('Valider bulletin error:', error);
    res.status(500).json({ error: 'Erreur lors de la validation du bulletin' });
  }
};

module.exports = {
  getEvaluations,
  createEvaluation,
  getNotes,
  createNote,
  updateNote,
  getAbsences,
  createAbsence,
  getAppreciations,
  createAppreciation,
  getBulletins,
  generateBulletin,
  validerBulletin
};
