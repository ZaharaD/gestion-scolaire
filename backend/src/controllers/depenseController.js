const prisma = require('../config/prisma');

const getCategoriesDepenses = async (req, res) => {
  try {
    const { etablissementId } = req.query;
    const where = etablissementId ? { etablissementId: parseInt(etablissementId) } : {};

    const categories = await prisma.categorieDepense.findMany({
      where,
      include: {
        etablissement: true,
        _count: {
          select: { depenses: true }
        }
      },
      orderBy: { nom: 'asc' }
    });

    res.json(categories);
  } catch (error) {
    console.error('Get categories depenses error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des catégories' });
  }
};

const createCategorieDepense = async (req, res) => {
  try {
    const { nom, description, etablissementId } = req.body;

    const categorie = await prisma.categorieDepense.create({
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
        table: 'categories_depenses',
        recordId: categorie.id,
        details: `Création catégorie dépense: ${nom}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(categorie);
  } catch (error) {
    console.error('Create categorie depense error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la catégorie' });
  }
};

const getDepenses = async (req, res) => {
  try {
    const { categorieId, etablissementId, annule } = req.query;
    const where = {};
    if (categorieId) where.categorieId = parseInt(categorieId);
    if (etablissementId) where.etablissementId = parseInt(etablissementId);
    if (annule !== undefined) where.annule = annule === 'true';

    const depenses = await prisma.depense.findMany({
      where,
      include: {
        categorie: true,
        etablissement: true
      },
      orderBy: { dateDepense: 'desc' }
    });

    res.json(depenses);
  } catch (error) {
    console.error('Get depenses error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des dépenses' });
  }
};

const createDepense = async (req, res) => {
  try {
    const { categorieId, montant, motif, dateDepense, pieceJustificative, etablissementId } = req.body;

    const depense = await prisma.depense.create({
      data: {
        categorieId: parseInt(categorieId),
        montant: parseFloat(montant),
        motif,
        dateDepense: dateDepense ? new Date(dateDepense) : new Date(),
        pieceJustificative,
        etablissementId: parseInt(etablissementId)
      },
      include: {
        categorie: true,
        etablissement: true
      }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'create',
        table: 'depenses',
        recordId: depense.id,
        details: `Création dépense: ${motif} - ${montant}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json(depense);
  } catch (error) {
    console.error('Create depense error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la dépense' });
  }
};

const annulerDepense = async (req, res) => {
  try {
    const { id } = req.params;

    const depense = await prisma.depense.update({
      where: { id: parseInt(id) },
      data: { annule: true },
      include: { categorie: true }
    });

    await prisma.journalAudit.create({
      data: {
        utilisateurId: req.user.id,
        action: 'update',
        table: 'depenses',
        recordId: depense.id,
        details: `Annulation dépense: ${depense.motif}`,
        ipAddress: req.ip
      }
    });

    res.json(depense);
  } catch (error) {
    console.error('Annuler depense error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation de la dépense' });
  }
};

const getBilanDepenses = async (req, res) => {
  try {
    const { etablissementId } = req.query;
    const where = { etablissementId: etablissementId ? parseInt(etablissementId) : undefined };

    // Total dépenses
    const totalDepenses = await prisma.depense.aggregate({
      where: { ...where, annule: false },
      _sum: { montant: true }
    });

    // Dépenses par catégorie
    const depensesParCategorie = await prisma.depense.groupBy({
      by: ['categorieId'],
      where: { ...where, annule: false },
      _sum: { montant: true },
      _count: true
    });

    // Get category names
    const categories = await prisma.categorieDepense.findMany({
      where: etablissementId ? { etablissementId: parseInt(etablissementId) } : {}
    });

    const depensesAvecCategories = depensesParCategorie.map(dp => ({
      ...dp,
      categorie: categories.find(c => c.id === dp.categorieId)
    }));

    res.json({
      totalDepenses: totalDepenses._sum.montant || 0,
      depensesParCategorie: depensesAvecCategories
    });
  } catch (error) {
    console.error('Get bilan depenses error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du bilan des dépenses' });
  }
};

module.exports = {
  getCategoriesDepenses,
  createCategorieDepense,
  getDepenses,
  createDepense,
  annulerDepense,
  getBilanDepenses
};
