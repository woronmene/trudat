import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/marketplace/my-bids - Get user's bids
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'active'; // active, ended, all

    // Get user's bids with pagination
    const skip = (page - 1) * limit;
    
    
    // Get bids first, then fetch related data separately to avoid Prisma issues
    const [bids, total] = await Promise.all([
      prisma.pollBid.findMany({
        where: {
          bidderId: session.user.id
        },
        include: {
          listing: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.pollBid.count({ 
        where: {
          bidderId: session.user.id
        }
      })
    ]);

    // Proactively end expired listings before computing my bids
    await prisma.pollListing.updateMany({
      where: { status: 'active', endDate: { lt: new Date() } },
      data: { status: 'expired' }
    });

    // Get poll IDs and fetch polls separately
const pollHashes = bids.map(b => String((b as any).listing.pollId)).filter(Boolean);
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

const pollMap = new Map(polls.map(p => [p.secureHash, p]));

    // Handle missing polls by skipping rows
    const bidsWithPolls = bids
      .map((bid) => {
        const poll = pollMap.get(String((bid as any).listing.pollId));
        if (!poll) return null;
        const listing = bid.listing as any;
        const isExpired = new Date(listing.endDate) < new Date();
        const biddingStatus = isExpired ? 'ended' : 'active';
        return {
          ...bid,
          listing: {
            ...bid.listing,
            poll,
            status: biddingStatus,
            canBid: !isExpired
          }
        };
      })
      .filter(Boolean);

    // Enrich bids with comprehensive status information
    const listingIds = Array.from(new Set(bidsWithPolls.map(b => b.listingId)));
    
    // Get marketplace transactions for winner status
    const txs = await prisma.marketplaceTransaction.findMany({
      where: {
        listingId: { in: listingIds },
        buyerId: session.user.id,
        status: { in: ['pending', 'completed'] }
      },
      select: { id: true, listingId: true, status: true }
    });
    const txByListing = new Map(txs.map(t => [t.listingId, t]));

    // Get current highest bid per listing with bidder info
    const topBids = new Map<string, { bidAmount: number; bidderId: string }>();
    await Promise.all(listingIds.map(async (lid) => {
      const top = await prisma.pollBid.findFirst({
        where: { listingId: lid },
        orderBy: { bidAmount: 'desc' },
        select: { bidAmount: true, bidderId: true }
      });
      if (top) {
        topBids.set(lid, { bidAmount: top.bidAmount, bidderId: top.bidderId });
      }
    }));

    // Get listing status information
    const listings = await prisma.pollListing.findMany({
      where: { id: { in: listingIds } },
      select: { 
        id: true, 
        status: true, 
        endDate: true, 
        biddingEndDate: true,
        listingType: true
      }
    });
    const listingInfo = new Map(listings.map(l => [l.id, l]));

    const enriched = bidsWithPolls.map(b => {
      const listing = listingInfo.get(b.listingId);
      const topBid = topBids.get(b.listingId);
      const isLeadingBid = topBid?.bidderId === session.user.id;
      const isWinner = !!txByListing.get(b.listingId);
      
      // Determine bidding status
      const now = new Date();
      const endDate = listing?.endDate ? new Date(listing.endDate) : null;
      const biddingEndDate = listing?.biddingEndDate ? new Date(listing.biddingEndDate) : null;
      
      let biddingStatus = 'active';
      if (listing?.status === 'ended' || listing?.status === 'sold') {
        biddingStatus = 'ended';
      } else if (endDate && endDate <= now) {
        biddingStatus = 'ended';
      } else if (biddingEndDate && biddingEndDate <= now) {
        biddingStatus = 'ended';
      }
      
      // Apply status filter
      if (status === 'active' && biddingStatus !== 'active') {
        return null; // Filter out non-active bids
      } else if (status === 'ended' && biddingStatus !== 'ended') {
        return null; // Filter out non-ended bids
      }
      // If status === 'all', include all bids

      return {
      ...b,
        isWinner,
        isLeadingBid,
        currentHighestBid: topBid?.bidAmount ?? 0,
        biddingStatus,
        listingStatus: listing?.status || 'unknown',
        listingType: listing?.listingType || 'unknown',
        endDate: listing?.endDate || null,
        biddingEndDate: listing?.biddingEndDate || null
      };
    });

    // Filter out null values (filtered bids)
    const filteredBids = enriched.filter(bid => bid !== null);
    

    return NextResponse.json({
      bids: filteredBids,
      pagination: {
        total: filteredBids.length,
        page,
        limit,
        totalPages: Math.ceil(filteredBids.length / limit),
      }
    }, { 
      headers: { 
        'Cache-Control': 'private, max-age=30', // Cache for 30 seconds
        'ETag': `"my-bids-${session.user.id}-${status}-${page}"` // ETag for conditional requests
      } 
    });
  } catch (error) {
    console.error('Error fetching my bids:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 