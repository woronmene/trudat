const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function showLagos() {
  try {
    const locations = await prisma.location.findMany({ where: { name: 'Lagos' }, select: { id: true, code: true } });
    if (locations.length === 0) {
      console.log('No Lagos locations found.');
    } else {
      console.log('Lagos locations:');
      locations.forEach(l => console.log(`id: ${l.id}, code: ${l.code}`));
    }
  } catch (error) {
    console.error('Error listing Lagos locations:', error);
  } finally {
    await prisma.$disconnect();
  }
}

showLagos(); 