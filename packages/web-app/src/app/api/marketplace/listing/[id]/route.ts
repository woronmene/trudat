import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: listingId } = await params;

    // Use secureHash-based approach for reliable poll lookups
    const baseListing = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            userLevel: true,
          }
        },
        bids: {
          include: {
            bidder: {
              select: {
                id: true,
                username: true,
                userLevel: true,
              }
            }
          },
          orderBy: { bidAmount: 'desc' }
        },
        _count: {
          select: { bids: true }
        }
      }
    });

    if (!baseListing) {
      console.warn('Listing not found in base query', { listingId });
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    // Get poll by secureHash (pollId is now secureHash)
    const poll = await prisma.poll.findFirst({
      where: { secureHash: baseListing.pollId },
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

    // Debug logging
    console.log(`View Details API - Listing ${listingId}: pollId=${baseListing.pollId}, found poll:`, !!poll);

    const responsePayload = {
      ...baseListing,
      poll: poll || {
        id: baseListing.pollId,
        title: 'Unknown Poll',
        description: '',
        voteCount: 0,
        commentCount: 0,
        createdAt: new Date(),
        imageUrl: null,
        isAnonymous: true,
        secureHash: baseListing.pollId,
      },
      sellerId: baseListing.seller?.id || null,
    };

    return NextResponse.json(responsePayload, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Error fetching listing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/marketplace/listing/[id] - Update a marketplace listing
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: listingId } = await params;
    const body = await request.json();
    const {
      listingType,
      minimumBid,
      fixedPrice,
      endDate,
      description
    } = body;

    // Validate required fields
    if (!listingType || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Find the listing and verify ownership
    const listing = await prisma.pollListing.findUnique({
      where: { id: listingId }
    });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    // Verify ownership
    if (listing.sellerId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized to edit this listing' }, { status: 403 });
    }

    // Validate that the poll still exists (using secureHash)
    const poll = await prisma.poll.findFirst({
      where: { secureHash: listing.pollId },
      select: { id: true, title: true, status: true }
    });

    if (!poll) {
      return NextResponse.json({ 
        error: 'The poll associated with this listing no longer exists' 
      }, { status: 400 });
    }

    // Check if poll is still in a valid state for marketplace
    if (poll.status !== 'live') {
      return NextResponse.json({ 
        error: 'The poll is no longer available for marketplace transactions' 
      }, { status: 400 });
    }

    // Calculate new delist date (endDate + 72 hours)
    const endDateObj = new Date(endDate);
    const delistDateObj = new Date(endDateObj.getTime() + (72 * 60 * 60 * 1000));

    // Update the listing
    const updatedListing = await prisma.pollListing.update({
      where: { id: listingId },
      data: {
        listingType,
        minimumBid: listingType === 'bidding' ? minimumBid : null,
        fixedPrice: listingType === 'direct_purchase' ? fixedPrice : null,
        endDate: endDateObj,
        delistDate: delistDateObj, // Update delist date when end date changes
        description
      }
    });

    return NextResponse.json({ 
      success: true, 
      listing: updatedListing,
      message: 'Listing updated successfully' 
    });

  } catch (error) {
    console.error('Error updating marketplace listing:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}