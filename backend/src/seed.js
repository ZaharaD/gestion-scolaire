const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create establishments
  const maternelle = await prisma.etablissement.upsert({
    where: { nom: 'Maternelle Arc-en-ciel' },
    update: {},
    create: {
      nom: 'Maternelle Arc-en-ciel',
      type: 'maternelle',
      adresse: 'Adresse Maternelle',
      telephone: '+221 33 000 0001',
      email: 'maternelle@arcciel.sn'
    }
  });

  const primaire = await prisma.etablissement.upsert({
    where: { nom: 'Complexe scolaire FDF' },
    update: {},
    create: {
      nom: 'Complexe scolaire FDF',
      type: 'primaire',
      adresse: 'Adresse Primaire',
      telephone: '+221 33 000 0002',
      email: 'primaire@fdf.sn'
    }
  });

  console.log('✅ Establishments created');

  // Create school year
  const anneeScolaire = await prisma.anneeScolaire.upsert({
    where: { libelle: '2024-2025' },
    update: {},
    create: {
      libelle: '2024-2025',
      dateDebut: new Date('2024-09-01'),
      dateFin: new Date('2025-07-31'),
      etablissementId: maternelle.id
    }
  });

  console.log('✅ School year created');

  // Hash password for admin
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@schoolmanager.sn' },
    update: {},
    create: {
      nom: 'Directrice',
      prenom: 'Admin',
      email: 'admin@schoolmanager.sn',
      password: hashedPassword,
      role: 'ADMIN',
      actif: true
    }
  });

  console.log('✅ Admin user created (email: admin@schoolmanager.sn, password: admin123)');

  // Create pedagogical user
  const pedagogique = await prisma.user.upsert({
    where: { email: 'enseignant@schoolmanager.sn' },
    update: {},
    create: {
      nom: 'Enseignant',
      prenom: 'Test',
      email: 'enseignant@schoolmanager.sn',
      password: hashedPassword,
      role: 'PEDAGOGIQUE',
      etablissementId: maternelle.id,
      actif: true
    }
  });

  console.log('✅ Pedagogical user created (email: enseignant@schoolmanager.sn, password: admin123)');

  // Create sample class
  const classe = await prisma.classe.create({
    data: {
      nom: 'PS A',
      niveau: 'PS',
      capacite: 30,
      etablissementId: maternelle.id,
      anneeScolaireId: anneeScolaire.id
    }
  });

  console.log('✅ Sample class created');

  // Assign pedagogical user to class
  await prisma.userClass.create({
    data: {
      userId: pedagogique.id,
      classeId: classe.id,
      peutSaisirAbsences: true
    }
  });

  console.log('✅ Pedagogical user assigned to class');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
