import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { FEATURE_FLAGS } from '@trudat/shared';
import { ObjectId } from 'mongodb';

// GET /api/marketplace/listings - Get all active listings
export async function GET(request: Request) {
  try {
    // Require authentication; marketplace follows platform-wide single-login policy
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search');
    const listingType = searchParams.get('listingType');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sortBy = searchParams.get('sortBy') || 'newest';
    const timeRemaining = searchParams.get('timeRemaining');
    const includeEndedPolls = searchParams.get('includeEndedPolls') === 'true';
    const includeArchivedPolls = searchParams.get('includeArchivedPolls') === 'true';

    // Get admin settings for marketplace
    const adminSettings = await prisma.adminSetting.findMany({
      where: {
        key: { in: ['marketplace.includeEndedPolls', 'marketplace.includeArchivedPolls'] }
      }
    });

    const adminIncludeEndedPolls = adminSettings.find(s => s.key === 'marketplace.includeEndedPolls')?.value === 'true';
    const adminIncludeArchivedPolls = adminSettings.find(s => s.key === 'marketplace.includeArchivedPolls')?.value === 'true';

    // After parsing query params and before fetching listings, ensure expired listings are ended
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

    // Get active listings with pagination
    const skip = (page - 1) * limit;
    
    // Simple where clause - just get active listings
    const whereClause: any = { status: 'active' };

    // Search: find matching poll IDs first, then constrain listings by pollId
    let searchPollIds: string[] | null = null;
    if (search) {
      const polls = await prisma.poll.findMany({
        where: {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ]
        },
        select: { id: true }
      });
      searchPollIds = polls.map(p => p.id);
      if (searchPollIds.length === 0) {
        return NextResponse.json({
          listings: [],
          pagination: { total: 0, page, limit, totalPages: 0, pages: 0 }
        });
      }
      whereClause.pollId = { in: searchPollIds };
    }

    // Optional: listing status filter (only if provided by client)
    if (status) {
      whereClause.status = status;
    }

    // Add listing type filter
    if (listingType && listingType !== 'all') {
      whereClause.listingType = listingType;
    }

    // Add price range filters
    if (minPrice || maxPrice) {
      const priceFilter: any = {};
      if (minPrice) {
        priceFilter.gte = parseFloat(minPrice);
      }
      if (maxPrice) {
        priceFilter.lte = parseFloat(maxPrice);
      }
      
      whereClause.OR = [
        { fixedPrice: priceFilter },
        { minimumBid: priceFilter }
      ];
    }

    // Remove time-based filters for production behavior

    // Category filter is skipped here to avoid nested relation filters that are unreliable in Mongo; could be added via pre-query of pollIds similar to search

    // Get listings first, then fetch related data
    let [listings, total] = await Promise.all([
      prisma.pollListing.findMany({
        where: whereClause,
        orderBy: (() => {
          switch (sortBy) {
            case 'oldest':
              return { createdAt: 'asc' };
            case 'price_low':
              return { fixedPrice: 'asc' };
            case 'price_high':
              return { fixedPrice: 'desc' };
            case 'ending_soon':
              return { endDate: 'asc' };
            default:
              return { createdAt: 'desc' };
          }
        })(),
        skip,
        take: limit,
        include: {
          seller: { select: { id: true, username: true, userLevel: true } },
          _count: { select: { bids: true } }
        }
      }),
      prisma.pollListing.count({ where: whereClause })
    ]);

    // Fallback: if filters over-constrain, relax to status-only to avoid empty grids
    if (listings.length === 0) {
      const relaxedWhere = { status: 'active' } as any;
      [listings, total] = await Promise.all([
        prisma.pollListing.findMany({
          where: relaxedWhere,
          orderBy: (() => {
            switch (sortBy) {
              case 'oldest':
                return { createdAt: 'asc' };
              case 'price_low':
                return { fixedPrice: 'asc' };
              case 'price_high':
                return { fixedPrice: 'desc' };
              case 'ending_soon':
                return { endDate: 'asc' };
              default:
                return { createdAt: 'desc' };
            }
          })(),
          skip,
          take: limit,
          include: {
            seller: { select: { id: true, username: true, userLevel: true } },
            _count: { select: { bids: true } }
          }
        }),
        prisma.pollListing.count({ where: relaxedWhere })
      ]);
    }

    // Final fallback: if still empty, load recent listings without filters (bounded by pagination)
    if (listings.length === 0) {
      [listings, total] = await Promise.all([
        prisma.pollListing.findMany({
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
          include: {
            seller: { select: { id: true, username: true, userLevel: true } },
            _count: { select: { bids: true } }
          }
        }),
        prisma.pollListing.count()
      ]);
    }

    // Get poll secureHashes and fetch polls separately (listing.pollId is the secureHash)
    const pollHashes = listings.map(l => String((l as any).pollId)).filter(Boolean);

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

    // Fetch highest bids and unique bidder counts for each listing
    const listingIds = listings.map(l => l.id);
    const highestBids = await prisma.pollBid.findMany({
      where: { listingId: { in: listingIds } },
            orderBy: { bidAmount: 'desc' },
      select: {
        listingId: true,
        bidAmount: true,
        bidderId: true,
        createdAt: true
      }
    });

    // Group bids by listing ID and get the highest bid for each
    const highestBidByListing = new Map();
    const uniqueBiddersByListing = new Map();
    
    highestBids.forEach(bid => {
      // Track highest bid
      if (!highestBidByListing.has(bid.listingId)) {
        highestBidByListing.set(bid.listingId, bid);
      }
      
      // Count unique bidders
      if (!uniqueBiddersByListing.has(bid.listingId)) {
        uniqueBiddersByListing.set(bid.listingId, new Set());
      }
      uniqueBiddersByListing.get(bid.listingId).add(bid.bidderId);
    });

    // Enrich listings with poll information
    const enrichedListings = listings.map(listing => {
      const poll = pollMap.get(String((listing as any).pollId)); // pollId is secureHash
      if (!poll) return null; // skip invalid row rather than fabricate

      // Determine if listing is expired
      const isExpired = new Date(listing.endDate) < new Date();
      const actualStatus = isExpired ? 'expired' : listing.status;

      // Get the highest bid for this listing
      const highestBid = highestBidByListing.get(listing.id);

        return {
        id: listing.id,
        pollId: listing.pollId,
        sellerId: listing.sellerId,
        listingType: listing.listingType,
        minimumBid: listing.minimumBid,
        fixedPrice: listing.fixedPrice,
        startDate: listing.startDate,
        endDate: listing.endDate,
        biddingEndDate: listing.biddingEndDate,
        status: actualStatus,
        canBid: !isExpired,
        description: listing.description,
        createdAt: listing.createdAt,
        updatedAt: listing.updatedAt,
        poll,
        seller: listing.seller,
        _count: { 
          bids: uniqueBiddersByListing.get(listing.id)?.size || 0 
        },
        highestBid: highestBid ? {
          bidAmount: highestBid.bidAmount,
          bidderId: highestBid.bidderId,
          createdAt: highestBid.createdAt
        } : null
        };
    });

    const safeListings = enrichedListings.filter(Boolean);

    // Return listings even if poll join fails; listing creation enforces poll status
    return NextResponse.json({
      listings: safeListings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        pages: Math.ceil(total / limit),
      }
    }, { 
      headers: { 
        'Cache-Control': 'private, max-age=60', // Cache for 60 seconds (longer for browse)
        'ETag': `"browse-${page}-${limit}-${sortBy}-${search || ''}-${listingType || ''}"` // ETag for conditional requests
      } 
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/marketplace/listings - Create a new listing
export async function POST(request: Request) {
  try {
    console.log('POST /api/marketplace/listings - Starting request');
    const session = await getServerSession(authOptions);
    console.log('Session data:', session);
    
    if (!session?.user) {
      console.log('No session or user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    console.log('User authenticated:', session.user.id);

    const body = await request.json();
    console.log('Request body:', body);
    
    const {
      pollId,
      listingType,
      minimumOffer,
      buyNowPrice,
      fixedPrice,
      startDate,
      endDate,
      description
    } = body;


    // Validate required fields
    if (!pollId || !listingType || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate and get the correct poll secureHash
    let pollSecureHash = pollId;
    
    // Check if pollId is actually a poll ID (ObjectId format) and convert to secureHash
    if (pollId.match(/^[0-9a-fA-F]{24}$/)) {
      const poll = await prisma.poll.findUnique({
        where: { id: pollId },
        select: { secureHash: true, title: true }
      });
      
      if (!poll) {
        return NextResponse.json(
          { error: 'Poll not found' },
          { status: 404 }
        );
      }
      
      pollSecureHash = poll.secureHash;
      console.log(`Converted poll ID ${pollId} to secureHash ${pollSecureHash} for poll: ${poll.title}`);
    } else {
      // Assume it's already a secureHash, verify it exists
      const poll = await prisma.poll.findFirst({
        where: { secureHash: pollId },
        select: { id: true, title: true }
      });
      
      if (!poll) {
        return NextResponse.json(
          { error: 'Poll not found' },
          { status: 404 }
        );
      }
      
      console.log(`Using secureHash ${pollId} for poll: ${poll.title}`);
    }

    // Validate price fields based on listing type
    if (listingType === 'bidding') {
      if (!minimumOffer || isNaN(minimumOffer) || minimumOffer <= 0) {
        return NextResponse.json(
          { error: 'Valid minimum offer is required for bidding listings' },
          { status: 400 }
        );
      }
      if (buyNowPrice && (isNaN(buyNowPrice) || buyNowPrice <= 0)) {
        return NextResponse.json(
          { error: 'Buy now price must be a valid positive number' },
          { status: 400 }
        );
      }
    } else if (listingType === 'direct_purchase') {
      if (!fixedPrice || isNaN(fixedPrice) || fixedPrice <= 0) {
        return NextResponse.json(
          { error: 'Valid fixed price is required for direct purchase listings' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Invalid listing type. Must be "bidding" or "direct_purchase"' },
        { status: 400 }
      );
    }

    // Get admin settings for marketplace
    const adminSettings = await prisma.adminSetting.findMany({
      where: {
        key: { in: ['marketplace.includeEndedPolls', 'marketplace.includeArchivedPolls'] }
      }
    });

    const adminIncludeEndedPolls = adminSettings.find(s => s.key === 'marketplace.includeEndedPolls')?.value === 'true';
    const adminIncludeArchivedPolls = adminSettings.find(s => s.key === 'marketplace.includeArchivedPolls')?.value === 'true';

    // Build allowed poll statuses based on admin settings
    const allowedPollStatuses = ['live']; // Always allow live polls
    if (adminIncludeEndedPolls) allowedPollStatuses.push('ended');
    if (adminIncludeArchivedPolls) allowedPollStatuses.push('archived');

    // Bypass broken Prisma ID queries entirely
    // Get all polls for the user and find by ID in JavaScript
    const userPolls = await prisma.poll.findMany({
      where: {
        userId: session.user.id,
        status: { in: allowedPollStatuses }
      }
    });
    
    const poll = userPolls.find(p => p.id === pollId);

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found, you do not own this poll, or poll status is not allowed for marketplace listing' },
        { status: 404 }
      );
    }

    // Check if poll is already listed
    const existingListing = await prisma.pollListing.findFirst({
      where: {
        pollId: pollId,
        status: { in: ['active'] }
      }
    });

    if (existingListing) {
      return NextResponse.json(
        { error: 'This poll is already listed in the marketplace' },
        { status: 400 }
      );
    }

    // Validate dates
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);
    
    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      );
    }
    
    if (endDateObj <= startDateObj) {
      return NextResponse.json(
        { error: 'End date must be after start date' },
        { status: 400 }
      );
    }

    console.log('Creating listing with data:', {
      pollId: pollSecureHash, // Use the validated secureHash
      sellerId: session.user.id,
      listingType,
      minimumOffer: listingType === 'bidding' ? minimumOffer : null,
      buyNowPrice: listingType === 'bidding' ? buyNowPrice : null,
      fixedPrice: listingType === 'direct_purchase' ? fixedPrice : null,
      startDate: startDateObj,
      endDate: endDateObj,
      description
    });

    // Calculate delist date (endDate + 72 hours)
    const delistDateObj = new Date(endDateObj.getTime() + (72 * 60 * 60 * 1000));

    // Create the listing
    const listing = await prisma.pollListing.create({
      data: {
        pollId: pollSecureHash, // Use the validated secureHash
        sellerId: session.user.id,
        listingType,
        minimumOffer: listingType === 'bidding' ? minimumOffer : null,
        buyNowPrice: listingType === 'bidding' ? buyNowPrice : null,
        fixedPrice: listingType === 'direct_purchase' ? fixedPrice : null,
        startDate: startDateObj,
        endDate: endDateObj,
        delistDate: delistDateObj, // Auto-delist 72 hours after end date
        description,
        status: 'active'
      }
    });

    return NextResponse.json({ 
      success: true, 
      listing,
      message: 'Listing created successfully' 
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating marketplace listing:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
} 