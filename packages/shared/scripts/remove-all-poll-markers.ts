import prisma from '../lib/prisma';

async function removeAllPollMarkers() {
  try {
    const result = await prisma.poll.updateMany({ data: { markers: null } });
    console.log(`All poll markers fields set to null. Updated ${result.count} polls.`);
  } catch (error) {
    console.error('Error removing poll markers:', error);
  } finally {
    await prisma.$disconnect();
  }
}

removeAllPollMarkers(); 