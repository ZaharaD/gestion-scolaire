const prisma = require('../config/prisma');

const checkEtablissementAccess = (req, res, next) => {
  // Admin peut accéder à tous les établissements
  if (req.user.role === 'ADMIN') {
    return next();
  }

  // Utilisateur pédagogique ne peut accéder qu'à son établissement
  if (req.user.etablissementId) {
    const requestedEtablissementId = parseInt(req.params.etablissementId) || 
                                       parseInt(req.body.etablissementId) ||
                                       parseInt(req.query.etablissementId);
    
    if (requestedEtablissementId && requestedEtablissementId !== req.user.etablissementId) {
      return res.status(403).json({ error: 'Accès refusé à cet établissement.' });
    }
  }

  next();
};

module.exports = checkEtablissementAccess;
