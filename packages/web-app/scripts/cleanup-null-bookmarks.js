/* Cleanup script: delete Bookmark rows with null createdAt */
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  try {
    const result = await prisma.bookmark.deleteMany({ where: { createdAt: null } });
    console.log('Deleted bookmarks with null createdAt:', result.count);
  } catch (e) {
    console.error('Cleanup error:', e);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();


