const Role = require('@prisma/client').Role;

const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission insuffisante.' });
    }

    next();
  };
};

const isAdmin = checkRole(Role.ADMIN);
const isPedagogique = checkRole(Role.PEDAGOGIQUE);
const isAdminOrPedagogique = checkRole(Role.ADMIN, Role.PEDAGOGIQUE);

module.exports = { checkRole, isAdmin, isPedagogique, isAdminOrPedagogique };
