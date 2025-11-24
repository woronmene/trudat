const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const pollNumber = process.argv[2] || 'vdm-hash-5-1748372152693';
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
    select: { createdAt: true }
  });
  if (!poll) {
    console.log('Poll not found');
  } else {
    console.log(`Poll created at: ${poll.createdAt.toISOString()}`);
  }
  await prisma.$disconnect();
}

main(); 