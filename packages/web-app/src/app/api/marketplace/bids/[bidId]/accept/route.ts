import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculatePlatformFees } from '@/lib/marketplace';

// POST /api/marketplace/bids/[bidId]/accept - seller accepts a bid
export async function POST(
  request: NextRequest,
  { params }: { params: { bidId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bidId = params.bidId;
    const bid = await prisma.pollBid.findUnique({
      where: { id: bidId },
      include: { bidder: true, listing: true }
    });
    if (!bid || !bid.listing) {
      return NextResponse.json({ error: 'Bid not found' }, { status: 404 });
    }

    const listing = bid.listing as any;
    if (listing.sellerId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (listing.status !== 'active') {
      return NextResponse.json({ error: 'Listing not active' }, { status: 400 });
    }

    // Ensure accepted bid is highest
    const top = await prisma.pollBid.findFirst({
      where: { listingId: listing.id },
      orderBy: { bidAmount: 'desc' }
    });
    if (!top || top.id !== bid.id) {
      return NextResponse.json({ error: 'Only highest bid can be accepted' }, { status: 400 });
    }

    // Create transaction (pending payment)
    const { platformFee, sellerPayout } = calculatePlatformFees(bid.bidAmount);
    const transaction = await prisma.marketplaceTransaction.create({
      data: {
        listingId: listing.id,
        buyerId: bid.bidderId,
        sellerId: listing.sellerId,
        transactionAmount: bid.bidAmount,
        platformFee,
        sellerPayout,
        status: 'pending',
        paymentMethod: 'platform_wallet'
      }
    });

    // Lock listing awaiting payment
    await prisma.pollListing.update({
      where: { id: listing.id },
      data: { status: 'awaiting_payment' }
    });

    // Create notification for the winning bidder
    await prisma.notification.create({
      data: {
        userId: bid.bidderId,
        type: 'BID_ACCEPTED',
        title: 'Bid Accepted!',
        message: `Your bid of $${bid.bidAmount} has been accepted. Complete payment to secure your poll.`,
        data: {
          listingId: listing.id,
          bidId: bid.id,
          transactionId: transaction.id,
          pollTitle: (listing as any).poll?.title || 'Unknown Poll'
        }
      }
    });

    return NextResponse.json({ success: true, transactionId: transaction.id });
  } catch (error) {
    console.error('Error accepting bid:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


