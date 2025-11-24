import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { listingId, bidAmount } = await request.json();

    if (!listingId || !bidAmount || bidAmount <= 0) {
      return NextResponse.json({ error: 'Invalid bid data' }, { status: 400 });
    }

    // Check if listing exists and is active
    const listing = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        },
        bids: {
          orderBy: {
            bidAmount: 'desc'
          }
        }
      }
    });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    if (listing.status !== 'active') {
      return NextResponse.json({ error: 'Listing is not active' }, { status: 400 });
    }

    if (listing.seller.id === session.user.id) {
      return NextResponse.json({ error: 'Cannot bid on your own listing' }, { status: 400 });
    }

    // Calculate minimum bid amount
    const currentHighestBid = listing.bids.length > 0 ? listing.bids[0].bidAmount : 0;
    const minimumBid = currentHighestBid > 0 ? currentHighestBid + 10 : (listing.minimumOffer || 0);
    
    // Check if bid meets minimum requirements
    if (bidAmount < minimumBid) {
      return NextResponse.json({ 
        error: `Bid amount must be at least $${minimumBid}` 
      }, { status: 400 });
    }

    // Check if user already has a bid on this listing
    const existingBid = await prisma.pollBid.findFirst({
      where: {
        listingId,
        bidderId: session.user.id,
        status: 'active'
      }
    });

    let bid;
    if (existingBid) {
      // Update existing bid
      bid = await prisma.pollBid.update({
        where: { id: existingBid.id },
        data: {
          bidAmount,
          updatedAt: new Date()
        },
        include: {
          bidder: {
            select: {
              id: true,
              username: true,
              userLevel: true,
            }
          }
        }
      });
    } else {
      // Create new bid
      bid = await prisma.pollBid.create({
        data: {
          listingId,
          bidderId: session.user.id,
          bidAmount,
        },
        include: {
          bidder: {
            select: {
              id: true,
              username: true,
              userLevel: true,
            }
          }
        }
      });
    }

    return NextResponse.json({ 
      success: true, 
      bid,
      message: 'Bid placed successfully' 
    });
  } catch (error) {
    console.error('Error placing bid:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
