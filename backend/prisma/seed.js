const { PrismaClient } = require('@prisma/client');
const { resetDemoData } = require('../services/seedService');

const prisma = new PrismaClient();

resetDemoData(prisma)
  .then(async () => {
    console.log('Seed de demonstração aplicado com sucesso.');
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error('Erro ao aplicar seed:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
