// Update listing to use secureHash
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateListingSecureHash() {
  try {
    console.log('=== UPDATING LISTING TO USE SECUREHASH ===\n');

    // Find the poll by secureHash
    const poll = await prisma.poll.findFirst({
      where: { secureHash: 'vdm-hash-8-1748372153137' },
      select: { id: true, title: true, secureHash: true }
    });

    if (!poll) {
      console.log('❌ Poll not found by secureHash!');
      return;
    }

    console.log('✅ Poll found:');
    console.log(`  ID: ${poll.id}`);
    console.log(`  Title: ${poll.title}`);
    console.log(`  SecureHash: ${poll.secureHash}`);

    // Update the listing to use secureHash as pollId
    const updatedListing = await prisma.pollListing.update({
      where: { id: '68e8ead21609fc25bab52e26' },
      data: { pollId: poll.secureHash }
    });

    console.log('\n✅ Listing updated successfully!');
    console.log(`  Listing ID: ${updatedListing.id}`);
    console.log(`  PollId (secureHash): ${updatedListing.pollId}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateListingSecureHash();
