# Guide d'installation - SCHOOL MANAGER

## Prérequis

- Node.js 18+ 
- PostgreSQL 14+
- npm ou yarn

## Étape 1 : Installation des dépendances

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

Ou depuis la racine :
```bash
npm run install:all
```

## Étape 2 : Configuration de la base de données

1. Créer une base de données PostgreSQL nommée `school_manager`

2. Copier le fichier d'exemple de configuration :
```bash
cd backend
cp .env.example .env
```

3. Éditer `backend/.env` et configurer la connexion à la base de données :
```
DATABASE_URL="postgresql://votre_user:votre_password@localhost:5432/school_manager?schema=public"
JWT_SECRET="votre-secret-key-securise"
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

## Étape 3 : Migrations et Seed

Exécuter les migrations pour créer les tables :
```bash
cd backend
npx prisma migrate dev --name init
```

Générer le client Prisma :
```bash
npx prisma generate
```

Peupler la base de données avec les données de test :
```bash
npx prisma db seed
```

**Comptes de test créés :**
- Admin: `admin@schoolmanager.sn` / `admin123`
- Enseignant: `enseignant@schoolmanager.sn` / `admin123`

## Étape 4 : Lancement de l'application

### Option 1 : Lancer les deux serveurs séparément

Terminal 1 - Backend :
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend :
```bash
cd frontend
npm run dev
```

### Option 2 : Lancer avec concurrently (depuis la racine)
```bash
npm run dev
```

## Accès à l'application

- Frontend : http://localhost:3000
- Backend API : http://localhost:3001
- Prisma Studio (visualiseur de base de données) : `npx prisma studio` (dans le dossier backend)

## Structure du projet

```
school-manager/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      # Schéma de la base de données
│   ├── src/
│   │   ├── config/            # Configuration (Prisma, etc.)
│   │   ├── controllers/       # Logique métier
│   │   ├── middleware/        # Authentification, permissions
│   │   ├── routes/            # Routes API
│   │   ├── seed.js            # Données de test
│   │   └── server.js          # Point d'entrée
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Composants React
│   │   ├── contexts/          # Contextes (Auth, etc.)
│   │   ├── pages/             # Pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## Modules à implémenter

Les routes sont créées mais les contrôleurs sont des placeholders. À implémenter :

- **Établissements** : CRUD complet
- **Utilisateurs** : Gestion des comptes et rôles
- **Classes** : CRUD et affectation aux enseignants
- **Élèves** : CRUD avec responsables
- **Inscriptions** : Gestion des inscriptions par année
- **Finances** : Factures, paiements, reçus
- **Personnel** : Gestion et salaires
- **Cantine** : Abonnements et paiements
- **Dépenses** : Catégories et dépenses
- **Pédagogie** : Évaluations, notes, absences, bulletins
- **Rapports** : PDF/Excel exports

## Sécurité

Le système inclut déjà :
- Authentification JWT
- Middleware de vérification des rôles (ADMIN / PEDAGOGIQUE)
- Middleware de vérification d'accès aux établissements
- Middleware de vérification d'accès aux classes
- Hashage des mots de passe avec bcrypt
- Journal d'audit pour les opérations sensibles

## Dépannage

### Erreur de connexion à la base de données
Vérifiez que PostgreSQL est en cours d'exécution et que les identifiants dans `.env` sont corrects.

### Erreur Prisma
Si vous rencontrez des erreurs Prisma, essayez :
```bash
npx prisma generate
npx prisma migrate dev
```

### Port déjà utilisé
Si le port 3000 ou 3001 est déjà utilisé, modifiez les variables PORT dans les fichiers de configuration.
