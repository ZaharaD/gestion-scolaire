const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Handle connection errors
prisma.$connect()
  .then(() => console.log('✅ Database connected'))
  .catch((e) => console.error('❌ Database connection error:', e));

module.exports = prisma;
