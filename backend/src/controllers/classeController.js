const prisma = require('../config/prisma');

const getAll = async (req, res) => {
  try {
    const { etablissementId, anneeScolaireId } = req.query;

    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (anneeScolaireId) where.anneeScolaireId = parseInt(anneeScolaireId);

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true }
      });
      where.id = { in: userClasses.map(uc => uc.classeId) };
    }

    const classes = await prisma.classe.findMany({
      where,
      include: {
        etablissement: true,
        anneeScolaire: true,
        userClasses: {
          include: {
            user: {
              select: { id: true, nom: true, prenom: true, email: true }
            }
          }
        },
        _count: {
          select: { eleves: true }
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json(classes);
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des classes' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check access
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClass = await prisma.userClass.findFirst({
        where: {
          userId: req.user.id,
          classeId: parseInt(id)
        }
      });
      if (!userClass) {
        return res.status(403).json({ error: 'Accès refusé à cette classe' });
      }
    }

    const classe = await prisma.classe.findUnique({
      where: { id: parseInt(id) },
      include: {
        etablissement: true,
        anneeScolaire: true,
        userClasses: {
          include: {
            user: {
              select: { id: true, nom: true, prenom: true, email: true }
            }
          }
        },
        eleves: {
          where: { archived: false },
          include: {
            inscriptions: {
              where: { statut: 'actif' }
            }
          }
        }
      }
    });

    if (!classe) {
      return res.status(404).json({ error: 'Classe non trouvée' });
    }

    res.json(classe);
  } catch (error) {
    console.error('Get classe error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la classe' });
  }
};

const create = async (req, res) => {
  try {
    const { nom, niveau, capacite, etablissementId, anneeScolaireId } = req.body;

    const classe = await prisma.classe.create({
      data: {
        nom,
        niveau,
        capacite: capacite ? parseInt(capacite) : null,
        etablissementId: parseInt(etablissementId),
        anneeScolaireId: parseInt(anneeScolaireId)
      },
      include: {
        etablissement: true,
        anneeScolaire: true
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'classes',
        recordId: classe.id,
        details: `Création classe: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(classe);
  } catch (error) {
    console.error('Create classe error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la classe' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, niveau, capacite, actif } = req.body;

    const classe = await prisma.classe.update({
      where: { id: parseInt(id) },
      data: {
        nom,
        niveau,
        capacite: capacite ? parseInt(capacite) : null,
        actif
      },
      include: {
        etablissement: true,
        anneeScolaire: true
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'classes',
        recordId: classe.id,
        details: `Modification classe: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.json(classe);
  } catch (error) {
    console.error('Update classe error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de la classe' });
  }
};

const assignTeacher = async (req, res) => {
  try {
    const { classeId } = req.params;
    const { userId, peutSaisirAbsences } = req.body;

    const userClass = await prisma.userClass.create({
      data: {
        userId: parseInt(userId),
        classeId: parseInt(classeId),
        peutSaisirAbsences: peutSaisirAbsences || false
      },
      include: {
        user: {
          select: { id: true, nom: true, prenom: true, email: true }
        },
        classe: {
          select: { id: true, nom: true }
        }
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'user_classes',
        recordId: userClass.id,
        details: `Affectation enseignant ${userId} à classe ${classeId}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(userClass);
  } catch (error) {
    console.error('Assign teacher error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'affectation de l\'enseignant' });
  }
};

module.exports = { getAll, getById, create, update, assignTeacher };
