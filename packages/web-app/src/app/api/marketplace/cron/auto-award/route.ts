import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculatePlatformFees } from '@/lib/marketplace';

// GET /api/marketplace/cron/auto-award - auto-accept highest bids for ended listings
export async function GET(_req: NextRequest) {
  try {
    const now = new Date();
    const endedListings = await prisma.pollListing.findMany({
      where: {
        status: 'active',
        endDate: { lte: now },
        listingType: 'bidding'
      },
      include: {
        bids: { orderBy: { bidAmount: 'desc' } }
      }
    });

    let processed = 0;
    for (const listing of endedListings) {
      const top = listing.bids[0];
      if (!top) {
        // No bids; mark as ended
        await prisma.pollListing.update({ where: { id: listing.id }, data: { status: 'ended' } });
        continue;
      }

      // Create transaction and move to awaiting_payment
      const { platformFee, sellerPayout } = calculatePlatformFees(top.bidAmount);
      await prisma.marketplaceTransaction.create({
        data: {
          listingId: listing.id,
          buyerId: top.bidderId,
          sellerId: listing.sellerId,
          transactionAmount: top.bidAmount,
          platformFee,
          sellerPayout,
          status: 'pending',
          paymentMethod: 'platform_wallet'
        }
      });
      await prisma.pollListing.update({ where: { id: listing.id }, data: { status: 'awaiting_payment' } });
      
      // Create notification for the winning bidder
      await prisma.notification.create({
        data: {
          userId: top.bidderId,
          type: 'BID_ACCEPTED',
          title: 'Bid Auto-Accepted!',
          message: `Your bid of $${top.bidAmount} was the highest when the listing ended. Complete payment to secure your poll.`,
          data: {
            listingId: listing.id,
            bidId: top.id,
            transactionId: transaction.id,
            pollTitle: (listing as any).poll?.title || 'Unknown Poll'
          }
        }
      });
      
      processed += 1;
    }

    return NextResponse.json({ success: true, processed });
  } catch (error) {
    console.error('Auto-award error', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


