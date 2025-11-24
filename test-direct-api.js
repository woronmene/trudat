// Test the API directly with Prisma
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function testDirectAPI() {
  try {
    console.log("=== TESTING DIRECT API LOGIC ===\n");

    // Test the exact same logic as the API
    const page = 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    // Auto-update expired listings
    await prisma.pollListing.updateMany({
      where: { status: "active", endDate: { lt: new Date() } },
      data: { status: "expired" },
    });

    // Get listings
    const whereClause = { status: "active" };

    const [listings, total] = await Promise.all([
      prisma.pollListing.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          seller: { select: { id: true, username: true, userLevel: true } },
          _count: { select: { bids: true } },
        },
      }),
      prisma.pollListing.count({ where: whereClause }),
    ]);

    console.log(`Found ${listings.length} listings, total: ${total}`);

    if (listings.length === 0) {
      console.log("❌ No listings found!");
      return;
    }

    // Get poll secureHashes
    const pollHashes = listings.map((l) => String(l.pollId)).filter(Boolean);
    console.log(`Poll hashes to fetch: ${pollHashes.join(", ")}`);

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
      },
    });

    console.log(`Found ${polls.length} polls by secureHash`);

    const pollMap = new Map(polls.map((p) => [p.secureHash, p]));

    // Enrich listings
    const enrichedListings = listings
      .map((listing) => {
        const poll = pollMap.get(String(listing.pollId));
        if (!poll) return null;

        return {
          id: listing.id,
          pollId: listing.pollId,
          title: poll.title,
          status: listing.status,
          seller: listing.seller,
          _count: listing._count,
        };
      })
      .filter((l) => l !== null);

    console.log(`Successfully enriched ${enrichedListings.length} listings:`);
    enrichedListings.forEach((l, i) => {
      console.log(
        `  ${i + 1}. ${l.title} (${l.status}) - Seller: ${l.seller.username}`
      );
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testDirectAPI();
