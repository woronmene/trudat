import prisma from './prisma';

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
}); 