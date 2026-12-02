const prisma = require('../config/prisma');

const checkClasseAccess = async (req, res, next) => {
  // Admin peut accéder à toutes les classes
  if (req.user.role === 'ADMIN') {
    return next();
  }

  // Utilisateur pédagogique ne peut accéder qu'à ses classes assignées
  if (req.user.role === 'PEDAGOGIQUE') {
    const classeId = parseInt(req.params.classeId) || 
                     parseInt(req.body.classeId) ||
                     parseInt(req.query.classeId);

    if (classeId) {
      const userClass = await prisma.userClass.findFirst({
        where: {
          userId: req.user.id,
          classeId: classeId
        }
      });

      if (!userClass) {
        return res.status(403).json({ error: 'Accès refusé à cette classe.' });
      }
    }
  }

  next();
};

module.exports = checkClasseAccess;
