import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/marketplace/my-listings - Get user's own listings
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'active';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Get user's listings with pagination
    const skip = (page - 1) * limit;
    
    const whereClause: any = {
      sellerId: session.user.id
    };

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    // Auto-update expired listings in the database
    const now = new Date();
    await prisma.pollListing.updateMany({
      where: { status: 'active', endDate: { lt: now } },
      data: { status: 'expired' }
    });

    // Auto-delist listings that have passed their delist date
    await prisma.pollListing.updateMany({
      where: { 
        status: 'expired', 
        delistDate: { lt: now } 
      },
      data: { status: 'delisted' }
    });

    // Get listings first, then fetch polls separately by secureHash
    const [listings, total] = await Promise.all([
      prisma.pollListing.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          seller: { select: { id: true, username: true, userLevel: true } },
          _count: { select: { bids: true } }
        }
      }),
      prisma.pollListing.count({ where: whereClause })
    ]);

    // Get poll secureHashes and fetch polls separately (listing.pollId is the secureHash)
    const pollHashes = listings.map(l => String(l.pollId)).filter(Boolean);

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

    // Get highest bids for each listing efficiently
    const listingIds = listings.map(l => l.id);
    const highestBids = await prisma.pollBid.findMany({
      where: { listingId: { in: listingIds } },
      orderBy: { bidAmount: 'desc' },
      select: { listingId: true, bidAmount: true }
    });

    const highestBidByListing = new Map<string, number>();
    for (const bid of highestBids) {
      if (!highestBidByListing.has(bid.listingId)) {
        highestBidByListing.set(bid.listingId, bid.bidAmount);
      }
    }

    // Enrich listings with poll and highest bid information
    const listingsWithPolls = listings
      .map(listing => {
        const poll = pollMap.get(String(listing.pollId)); // pollId is secureHash
        if (!poll) return null; // skip invalid rows
        const isExpired = new Date(listing.endDate) < new Date();
        const actualStatus = isExpired ? 'expired' : listing.status;
        return {
          ...listing,
          poll,
          status: actualStatus,
          canBid: !isExpired,
          highestBidAmount: highestBidByListing.get(listing.id) ?? 0
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      listings: listingsWithPolls,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      }
    }, { 
      headers: { 
        'Cache-Control': 'private, max-age=30', // Cache for 30 seconds
        'ETag': `"my-listings-${session.user.id}-${status}-${page}"` // ETag for conditional requests
      } 
    });
  } catch (error) {
    console.error('Error fetching my listings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 