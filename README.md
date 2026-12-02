# SCHOOL MANAGER

Plateforme centralisée de gestion scolaire pour la Maternelle Arc-en-ciel et le Complexe scolaire FDF.

## Architecture

- **Frontend**: React (Tableaux de bord, Formulaires, Graphiques)
- **Backend**: Node.js + Express (API REST)
- **ORM**: Prisma
- **Database**: PostgreSQL

## Installation

Voir [INSTALLATION.md](./INSTALLATION.md) pour le guide d'installation détaillé.

### Prérequis
- Node.js 18+
- PostgreSQL 14+

### Installation rapide

```bash
npm run install:all
```

### Configuration

1. Créer une base de données PostgreSQL
2. Copier `backend/.env.example` vers `backend/.env`
3. Configurer DATABASE_URL et JWT_SECRET dans `backend/.env`
4. Exécuter les migrations :

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### Lancement

```bash
npm run dev
```

- Backend: http://localhost:3001
- Frontend: http://localhost:3000

## Comptes de test

- **Admin**: admin@schoolmanager.sn / admin123
- **Enseignant**: enseignant@schoolmanager.sn / admin123

## Structure du projet

```
school-manager/
├── backend/          # API Node.js + Express + Prisma
│   ├── prisma/       # Schéma de base de données
│   ├── src/
│   │   ├── config/   # Configuration Prisma
│   │   ├── controllers/  # Logique métier
│   │   ├── middleware/   # Auth, permissions
│   │   ├── routes/       # Routes API
│   │   └── server.js
│   └── package.json
├── frontend/         # Application React
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   └── pages/
│   └── package.json
└── README.md
```

## État du projet

### ✅ Terminé
- Structure du projet
- Schéma Prisma complet (toutes les entités)
- Authentification JWT
- Middleware de rôles (ADMIN/PEDAGOGIQUE)
- Middleware d'accès aux établissements et classes
- Routes API avec placeholders
- Frontend React avec routing
- Page de connexion
- Layout avec sidebar
- Dashboard de base
- Seed de données de test

### 🚧 À implémenter
- Contrôleurs complets pour chaque module
- Pages frontend pour chaque module
- Graphiques avec Recharts
- Exports PDF/Excel
- Tests

## Sécurité

- Authentification JWT avec tokens
- Hashage des mots de passe (bcrypt)
- Vérification des rôles côté serveur
- Filtrage des données par établissement
- Filtrage des classes pour utilisateurs pédagogiques
- Journal d'audit des opérations sensibles
