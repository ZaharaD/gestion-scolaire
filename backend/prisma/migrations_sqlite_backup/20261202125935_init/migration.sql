-- CreateTable
CREATE TABLE "etablissements" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "adresse" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'PEDAGOGIQUE',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "etablissementId" INTEGER,
    CONSTRAINT "users_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_classes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "classeId" INTEGER NOT NULL,
    "peutSaisirAbsences" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_classes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_classes_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "annees_scolaires" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "libelle" TEXT NOT NULL,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "annees_scolaires_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "classes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "niveau" TEXT NOT NULL,
    "capacite" INTEGER,
    "etablissementId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "classes_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "classes_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "eleves" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "matricule" TEXT,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "dateNaissance" DATETIME NOT NULL,
    "lieuNaissance" TEXT,
    "sexe" TEXT NOT NULL,
    "photo" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "classeId" INTEGER,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "eleves_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "eleves_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "responsables" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT,
    "adresse" TEXT,
    "profession" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "eleve_responsables" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "responsableId" INTEGER NOT NULL,
    "typeLien" TEXT NOT NULL,
    "estPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "eleve_responsables_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "eleve_responsables_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "responsables" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inscriptions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "classeId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "tarifId" INTEGER,
    "dateInscription" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statut" TEXT NOT NULL DEFAULT 'actif',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "inscriptions_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inscriptions_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inscriptions_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inscriptions_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inscriptions_tarifId_fkey" FOREIGN KEY ("tarifId") REFERENCES "tarifs" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "types_frais" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "types_frais_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tarifs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "typeFraisId" INTEGER NOT NULL,
    "classeId" INTEGER,
    "anneeScolaireId" INTEGER NOT NULL,
    "montant" REAL NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "tarifs_typeFraisId_fkey" FOREIGN KEY ("typeFraisId") REFERENCES "types_frais" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tarifs_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "tarifs_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tarifs_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "factures" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "inscriptionId" INTEGER NOT NULL,
    "tarifId" INTEGER,
    "montantTotal" REAL NOT NULL,
    "montantPaye" REAL NOT NULL DEFAULT 0,
    "solde" REAL NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'impaye',
    "etablissementId" INTEGER NOT NULL,
    "dateEmission" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "factures_inscriptionId_fkey" FOREIGN KEY ("inscriptionId") REFERENCES "inscriptions" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "factures_tarifId_fkey" FOREIGN KEY ("tarifId") REFERENCES "tarifs" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "factures_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "paiements" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "factureId" INTEGER NOT NULL,
    "montant" REAL NOT NULL,
    "modePaiement" TEXT NOT NULL,
    "reference" TEXT,
    "datePaiement" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "numeroRecu" TEXT NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "paiements_factureId_fkey" FOREIGN KEY ("factureId") REFERENCES "factures" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "paiements_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "personnel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "matricule" TEXT,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "fonction" TEXT NOT NULL,
    "telephone" TEXT,
    "email" TEXT,
    "adresse" TEXT,
    "dateRecrutement" DATETIME,
    "etablissementId" INTEGER NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "personnel_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "contrats" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "personnelId" INTEGER NOT NULL,
    "typeContrat" TEXT NOT NULL,
    "salaireBase" REAL NOT NULL,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME,
    "etablissementId" INTEGER NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "contrats_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "personnel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "contrats_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "periodes_paie" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "contratId" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME NOT NULL,
    "montantDu" REAL NOT NULL,
    "montantPaye" REAL NOT NULL DEFAULT 0,
    "solde" REAL NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'impaye',
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "periodes_paie_contratId_fkey" FOREIGN KEY ("contratId") REFERENCES "contrats" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "periodes_paie_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "paiements_salaires" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "periodePaieId" INTEGER NOT NULL,
    "personnelId" INTEGER NOT NULL,
    "montant" REAL NOT NULL,
    "datePaiement" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modePaiement" TEXT NOT NULL,
    "reference" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "paiements_salaires_periodePaieId_fkey" FOREIGN KEY ("periodePaieId") REFERENCES "periodes_paie" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "paiements_salaires_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "personnel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "paiements_salaires_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "abonnements_cantine" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "periode" TEXT NOT NULL,
    "tarif" REAL NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "abonnements_cantine_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "abonnements_cantine_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "paiements_cantine" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "abonnementId" INTEGER NOT NULL,
    "montant" REAL NOT NULL,
    "datePaiement" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modePaiement" TEXT NOT NULL,
    "reference" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "paiements_cantine_abonnementId_fkey" FOREIGN KEY ("abonnementId") REFERENCES "abonnements_cantine" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "paiements_cantine_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "categories_depenses" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "categories_depenses_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "depenses" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "categorieId" INTEGER NOT NULL,
    "montant" REAL NOT NULL,
    "motif" TEXT NOT NULL,
    "dateDepense" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pieceJustificative" TEXT,
    "etablissementId" INTEGER NOT NULL,
    "annule" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "depenses_categorieId_fkey" FOREIGN KEY ("categorieId") REFERENCES "categories_depenses" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "depenses_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "evaluations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titre" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "coefficient" REAL NOT NULL DEFAULT 1,
    "dateEvaluation" DATETIME NOT NULL,
    "periode" TEXT NOT NULL,
    "classeId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "auteurId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "evaluations_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "evaluations_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "evaluations_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "evaluations_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "notes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "evaluationId" INTEGER NOT NULL,
    "eleveId" INTEGER NOT NULL,
    "valeur" REAL NOT NULL,
    "observation" TEXT,
    "auteurId" INTEGER NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "classeId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "notes_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "evaluations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "notes_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "notes_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "notes_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "notes_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "notes_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "appreciations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "periode" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "auteurId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "classeId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "appreciations_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "appreciations_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "appreciations_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "appreciations_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "appreciations_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "absences" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "type" TEXT NOT NULL,
    "duree" INTEGER,
    "motif" TEXT,
    "justifie" BOOLEAN NOT NULL DEFAULT false,
    "auteurId" INTEGER NOT NULL,
    "classeId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "absences_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "absences_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "absences_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "absences_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "absences_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bulletins" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eleveId" INTEGER NOT NULL,
    "classeId" INTEGER NOT NULL,
    "anneeScolaireId" INTEGER NOT NULL,
    "periode" TEXT NOT NULL,
    "moyenneGenerale" REAL,
    "rang" INTEGER,
    "appreciationGenerale" TEXT,
    "statut" TEXT NOT NULL DEFAULT 'brouillon',
    "dateValidation" DATETIME,
    "validateurId" INTEGER,
    "etablissementId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "bulletins_eleveId_fkey" FOREIGN KEY ("eleveId") REFERENCES "eleves" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bulletins_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bulletins_anneeScolaireId_fkey" FOREIGN KEY ("anneeScolaireId") REFERENCES "annees_scolaires" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bulletins_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "journal_audit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "utilisateurId" INTEGER NOT NULL,
    "action" TEXT NOT NULL,
    "table" TEXT NOT NULL,
    "recordId" INTEGER,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "etablissementId" INTEGER,
    CONSTRAINT "journal_audit_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "journal_audit_etablissementId_fkey" FOREIGN KEY ("etablissementId") REFERENCES "etablissements" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "etablissements_nom_key" ON "etablissements"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_classes_userId_classeId_key" ON "user_classes"("userId", "classeId");

-- CreateIndex
CREATE UNIQUE INDEX "annees_scolaires_libelle_key" ON "annees_scolaires"("libelle");

-- CreateIndex
CREATE UNIQUE INDEX "classes_etablissementId_anneeScolaireId_nom_key" ON "classes"("etablissementId", "anneeScolaireId", "nom");

-- CreateIndex
CREATE UNIQUE INDEX "eleves_matricule_key" ON "eleves"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "eleve_responsables_eleveId_responsableId_key" ON "eleve_responsables"("eleveId", "responsableId");

-- CreateIndex
CREATE UNIQUE INDEX "inscriptions_eleveId_anneeScolaireId_key" ON "inscriptions"("eleveId", "anneeScolaireId");

-- CreateIndex
CREATE UNIQUE INDEX "factures_numero_key" ON "factures"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "paiements_numeroRecu_key" ON "paiements"("numeroRecu");

-- CreateIndex
CREATE UNIQUE INDEX "personnel_matricule_key" ON "personnel"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "notes_evaluationId_eleveId_key" ON "notes"("evaluationId", "eleveId");

-- CreateIndex
CREATE UNIQUE INDEX "appreciations_eleveId_anneeScolaireId_periode_key" ON "appreciations"("eleveId", "anneeScolaireId", "periode");

-- CreateIndex
CREATE UNIQUE INDEX "bulletins_eleveId_anneeScolaireId_periode_key" ON "bulletins"("eleveId", "anneeScolaireId", "periode");
