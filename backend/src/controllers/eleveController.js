const prisma = require('../config/prisma');

const getAll = async (req, res) => {
  try {
    const { etablissementId, classeId, archived } = req.query;

    const where = {};
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (classeId) where.classeId = parseInt(classeId);
    if (archived !== undefined) where.archived = archived === 'true';

    // Filter by user's classes if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const userClasses = await prisma.userClass.findMany({
        where: { userId: req.user.id },
        select: { classeId: true }
      });
      where.classeId = { in: userClasses.map(uc => uc.classeId) };
    }

    const eleves = await prisma.eleve.findMany({
      where,
      include: {
        etablissement: true,
        classe: true,
        eleveResponsables: {
          include: {
            responsable: true
          }
        },
        inscriptions: {
          include: {
            anneeScolaire: true,
            classe: true
          }
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json(eleves);
  } catch (error) {
    console.error('Get eleves error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des élèves' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check access if pedagogical
    if (req.user.role === 'PEDAGOGIQUE') {
      const eleve = await prisma.eleve.findUnique({
        where: { id: parseInt(id) },
        select: { classeId: true }
      });

      if (eleve?.classeId) {
        const userClass = await prisma.userClass.findFirst({
          where: {
            userId: req.user.id,
            classeId: eleve.classeId
          }
        });
        if (!userClass) {
          return res.status(403).json({ error: 'Accès refusé à cet élève' });
        }
      }
    }

    const eleve = await prisma.eleve.findUnique({
      where: { id: parseInt(id) },
      include: {
        etablissement: true,
        classe: true,
        eleveResponsables: {
          include: {
            responsable: true
          }
        },
        inscriptions: {
          include: {
            anneeScolaire: true,
            classe: true,
            factures: true
          }
        },
        notes: {
          include: {
            evaluation: true
          }
        },
        appreciations: true,
        absences: true,
        bulletins: true
      }
    });

    if (!eleve) {
      return res.status(404).json({ error: 'Élève non trouvé' });
    }

    res.json(eleve);
  } catch (error) {
    console.error('Get eleve error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'élève' });
  }
};

const create = async (req, res) => {
  try {
    const { matricule, nom, prenom, dateNaissance, lieuNaissance, sexe, photo, etablissementId, classeId, responsables } = req.body;

    const eleve = await prisma.eleve.create({
      data: {
        matricule,
        nom,
        prenom,
        dateNaissance: new Date(dateNaissance),
        lieuNaissance,
        sexe,
        photo,
        etablissementId: parseInt(etablissementId),
        classeId: classeId ? parseInt(classeId) : null
      },
      include: {
        etablissement: true,
        classe: true
      }
    });

    // Create responsables if provided
    if (responsables && responsables.length > 0) {
      for (const resp of responsables) {
        // Create or find responsable
        let responsable = await prisma.responsable.findFirst({
          where: { telephone: resp.telephone }
        });

        if (!responsable) {
          responsable = await prisma.responsable.create({
            data: {
              nom: resp.nom,
              prenom: resp.prenom,
              telephone: resp.telephone,
              email: resp.email,
              adresse: resp.adresse,
              profession: resp.profession
            }
          });
        }

        // Link to eleve
        await prisma.eleveResponsable.create({
          data: {
            eleveId: eleve.id,
            responsableId: responsable.id,
            typeLien: resp.typeLien,
            estPrincipal: resp.estPrincipal || false
          }
        });
      }
    }

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'eleves',
        recordId: eleve.id,
        details: `Création élève: ${nom} ${prenom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(eleve);
  } catch (error) {
    console.error('Create eleve error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'élève' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { matricule, nom, prenom, dateNaissance, lieuNaissance, sexe, photo, classeId, archived } = req.body;

    const eleve = await prisma.eleve.update({
      where: { id: parseInt(id) },
      data: {
        matricule,
        nom,
        prenom,
        dateNaissance: dateNaissance ? new Date(dateNaissance) : undefined,
        lieuNaissance,
        sexe,
        photo,
        classeId: classeId ? parseInt(classeId) : null,
        archived
      },
      include: {
        etablissement: true,
        classe: true
      }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'eleves',
        recordId: eleve.id,
        details: `Modification élève: ${nom} ${prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(eleve);
  } catch (error) {
    console.error('Update eleve error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'élève' });
  }
};

const archive = async (req, res) => {
  try {
    const { id } = req.params;

    const eleve = await prisma.eleve.update({
      where: { id: parseInt(id) },
      data: { archived: true }
    });

    // Log audit
    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'eleves',
        recordId: eleve.id,
        details: `Archivage élève: ${eleve.nom} ${eleve.prenom}`,
        ipAddress: req.ip
      }
    });

    res.json(eleve);
  } catch (error) {
    console.error('Archive eleve error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'archivage de l\'élève' });
  }
};

module.exports = { getAll, getById, create, update, archive };
