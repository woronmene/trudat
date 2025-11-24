import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/marketplace/cleanup - Clean up expired listings and handle automatic delisting
export async function POST(request: NextRequest) {
  try {
    const now = new Date();

    // 1. Update expired listings (past end date) to 'expired' status
    const expiredListings = await prisma.pollListing.updateMany({
      where: { 
        status: 'active', 
        endDate: { lt: now } 
      },
      data: { status: 'expired' }
    });

    // 2. Auto-delist listings that have passed their delist date
    const autoDelistedListings = await prisma.pollListing.updateMany({
      where: { 
        status: 'expired', 
        delistDate: { lt: now } 
      },
      data: { status: 'delisted' }
    });

    // 3. For sold items, clean up transaction records (keep only essential data)
    // This would be called after a successful sale to archive transaction data
    const soldListings = await prisma.pollListing.findMany({
      where: { status: 'sold' },
      include: {
        transactions: true,
        bids: true
      }
    });

    // Archive transaction data for sold items (keep minimal records)
    for (const listing of soldListings) {
      if (listing.transactions.length > 0) {
        // Keep only the successful transaction, archive the rest
        const successfulTransaction = listing.transactions.find(t => t.status === 'completed');
        if (successfulTransaction) {
          // Archive non-essential transaction data
          await prisma.marketplaceTransaction.update({
            where: { id: successfulTransaction.id },
            data: {
              // Keep essential fields, remove sensitive data if needed
              paymentReference: null, // Remove payment reference for privacy
            }
          });

          // Delete failed/cancelled transactions
          await prisma.marketplaceTransaction.deleteMany({
            where: {
              listingId: listing.id,
              status: { in: ['pending', 'disputed', 'refunded'] }
            }
          });
        }
      }

      // Archive bid data (keep only winning bid if applicable)
      if (listing.bids.length > 0) {
        // Keep only the highest bid, delete others
        const highestBid = listing.bids.reduce((prev, current) => 
          (prev.bidAmount > current.bidAmount) ? prev : current
        );
        
        await prisma.pollBid.deleteMany({
          where: {
            listingId: listing.id,
            id: { not: highestBid.id }
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      expiredListings: expiredListings.count,
      autoDelistedListings: autoDelistedListings.count,
      processedSoldListings: soldListings.length,
      message: 'Marketplace cleanup completed successfully'
    });

  } catch (error) {
    console.error('Marketplace cleanup error:', error);
    return NextResponse.json(
      { error: 'Failed to cleanup marketplace listings' },
      { status: 500 }
    );
  }
}

// GET /api/marketplace/cleanup - Get cleanup statistics
export async function GET(request: NextRequest) {
  try {
    const now = new Date();
    const seventyTwoHoursAgo = new Date(now.getTime() - (72 * 60 * 60 * 1000));

    // Count listings that need cleanup
    const expiredCount = await prisma.pollListing.count({
      where: { 
        status: 'active', 
        endDate: { lt: now } 
      }
    });

    const autoDelistCount = await prisma.pollListing.count({
      where: { 
        status: 'expired', 
        delistDate: { lt: now } 
      }
    });

    const soldCount = await prisma.pollListing.count({
      where: { status: 'sold' }
    });

    return NextResponse.json({
      expiredListings: expiredCount,
      autoDelistListings: autoDelistCount,
      soldListings: soldCount,
      lastChecked: now.toISOString()
    });

  } catch (error) {
    console.error('Marketplace cleanup stats error:', error);
    return NextResponse.json(
      { error: 'Failed to get cleanup statistics' },
      { status: 500 }
    );
  }
}
