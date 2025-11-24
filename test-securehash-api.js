// Test the secureHash-based API
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testSecureHashAPI() {
  try {
    console.log('=== TESTING SECUREHASH-BASED API ===\n');

    // Test 1: Check listing
    const listing = await prisma.pollListing.findFirst({
      where: { id: '68e8ead21609fc25bab52e26' }
    });

    if (!listing) {
      console.log('❌ Listing not found!');
      return;
    }

    console.log('✅ Listing found:');
    console.log(`  ID: ${listing.id}`);
    console.log(`  PollId (secureHash): ${listing.pollId}`);
    console.log(`  Status: ${listing.status}`);

    // Test 2: Find poll by secureHash
    const poll = await prisma.poll.findFirst({
      where: { secureHash: listing.pollId }
    });

    if (!poll) {
      console.log('❌ Poll not found by secureHash!');
      return;
    }

    console.log('\n✅ Poll found by secureHash:');
    console.log(`  ID: ${poll.id}`);
    console.log(`  Title: ${poll.title}`);
    console.log(`  SecureHash: ${poll.secureHash}`);

    // Test 3: Simulate API query
    console.log('\n🔍 Testing API query logic...');
    const listings = await prisma.pollListing.findMany({
      where: { status: 'active' },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        seller: { select: { id: true, username: true, userLevel: true } },
        _count: { select: { bids: true } }
      }
    });

    console.log(`  Found ${listings.length} active listings`);

    // Get poll secureHashes
    const pollHashes = listings.map(l => String(l.pollId)).filter(Boolean);
    console.log(`  Poll hashes to fetch: ${pollHashes.join(', ')}`);

    // Fetch polls by secureHash
    const polls = await prisma.poll.findMany({
      where: { secureHash: { in: pollHashes } },
      select: {
        id: true,
        title: true,
        description: true,
        voteCount: true,
        commentCount: true,
        createdAt: true,
        imageUrl: true,
        isAnonymous: true,
        status: true,
        secureHash: true,
      }
    });

    console.log(`  Found ${polls.length} polls by secureHash`);

    const pollMap = new Map(polls.map(p => [p.secureHash, p]));

    // Test mapping
    const enrichedListings = listings.map(listing => {
      const poll = pollMap.get(String(listing.pollId));
      if (!poll) return null;
      
      return {
        id: listing.id,
        pollId: listing.pollId,
        title: poll.title,
        status: listing.status
      };
    }).filter(l => l !== null);

    console.log(`  Successfully enriched ${enrichedListings.length} listings`);
    enrichedListings.forEach((l, i) => {
      console.log(`  ${i + 1}. ${l.title} (${l.status})`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSecureHashAPI();
