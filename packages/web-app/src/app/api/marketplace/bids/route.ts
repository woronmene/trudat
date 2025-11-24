import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notifyBidPlaced, notifyBidOutbid, notifyHighestBidder } from '@/lib/marketplace-notifications';

// POST /api/marketplace/bids - Place a bid on a listing
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { listingId, amount, message } = await request.json();
    if (!listingId || !amount) {
      return NextResponse.json(
        { error: 'Listing ID and amount are required' },
        { status: 400 }
      );
    }

    // Validate the listing exists and is active
    const listing = await prisma.pollListing.findFirst({
      where: {
        id: listingId,
        status: 'active',
        endDate: { gte: new Date() }
      },
      include: {
        bids: {
          orderBy: {
            bidAmount: 'desc'
          },
          take: 1
        }
      }
    });

    if (!listing) {
      return NextResponse.json(
        { error: 'Listing not found or no longer active' },
        { status: 404 }
      );
    }

    // Check if user is the seller
    if (listing.sellerId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot bid on your own listing' },
        { status: 400 }
      );
    }

    // Check if it's a bidding listing
    if (listing.listingType !== 'bidding') {
      return NextResponse.json(
        { error: 'This listing does not accept bids' },
        { status: 400 }
      );
    }

    // Check minimum bid requirements
    const currentHighestBid = listing.bids[0]?.bidAmount || 0;
    const minimumBid = listing.minimumBid || 0;
    const requiredBid = Math.max(currentHighestBid + 0.01, minimumBid);

    if (amount < requiredBid) {
      return NextResponse.json(
        { error: `Bid must be at least $${requiredBid.toFixed(2)}` },
        { status: 400 }
      );
    }

    // Check if user already has an active bid on this listing
    const existingBid = await prisma.pollBid.findFirst({
      where: {
        listingId,
        bidderId: session.user.id,
        status: 'active'
      }
    });

    let bid;
    let isNewBid = false;

    if (existingBid) {
      // Update existing bid
      bid = await prisma.pollBid.update({
        where: { id: existingBid.id },
        data: {
          bidAmount: amount,
          updatedAt: new Date()
        },
        include: {
          bidder: {
            select: {
              id: true,
              username: true,
              userLevel: true
            }
          }
        }
      });
      isNewBid = false;
    } else {
      // Create new bid
      bid = await prisma.pollBid.create({
        data: {
          listingId,
          bidderId: session.user.id,
          bidAmount: amount,
          status: 'active'
        },
        include: {
          bidder: {
            select: {
              id: true,
              username: true,
              userLevel: true
            }
          }
        }
      });
      isNewBid = true;
    }

    // Get listing and poll details for notifications
    const listingForNotification = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        seller: { select: { id: true, username: true } }
      }
    });

    if (listingForNotification) {
      const poll = await prisma.poll.findFirst({
        where: { secureHash: listingForNotification.pollId },
        select: { title: true }
      });

      const pollTitle = poll?.title || 'Unknown Poll';

      // Notify seller about new/updated bid
      console.log(`Notifying seller ${listingForNotification.sellerId} about bid on ${pollTitle}`);
      await notifyBidPlaced(listingId, pollTitle, amount, listingForNotification.sellerId);

      // Handle notifications for other bidders
      if (isNewBid) {
        // New bid - notify previous highest bidder if they were outbid
        const previousHighestBid = listing.bids[0];
        if (previousHighestBid && previousHighestBid.bidderId !== session.user.id) {
          console.log(`Notifying previous highest bidder ${previousHighestBid.bidderId} they were outbid`);
          await notifyBidOutbid(listingId, pollTitle, amount, previousHighestBid.bidderId);
        }
      } else {
        // Updated bid - notify all other bidders that they've been outbid
        const otherBidders = listing.bids
          .filter(b => b.bidderId !== session.user.id)
          .map(b => b.bidderId);
        
        for (const bidderId of otherBidders) {
          console.log(`Notifying bidder ${bidderId} they were outbid`);
          await notifyBidOutbid(listingId, pollTitle, amount, bidderId);
        }
      }

      // Notify the current bidder that they are now the highest bidder
      console.log(`Notifying current bidder ${session.user.id} they are highest bidder`);
      await notifyHighestBidder(listingId, pollTitle, amount, session.user.id);
    }

    return NextResponse.json({ 
      success: true, 
      bid,
      message: 'Bid placed successfully' 
    });
  } catch (error) {
    console.error('Error creating bid:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/marketplace/bids - Get bids for a listing
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listingId');

    if (!listingId) {
      return NextResponse.json(
        { error: 'Listing ID is required' },
        { status: 400 }
      );
    }

    // Get bids for the listing
    const bids = await prisma.pollBid.findMany({
      where: {
        listingId: listingId
      },
      include: {
        bidder: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        }
      },
      orderBy: {
        bidAmount: 'desc'
      }
    });

    return NextResponse.json({ 
      bids
    });

  } catch (error) {
    console.error('Error fetching bids:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 