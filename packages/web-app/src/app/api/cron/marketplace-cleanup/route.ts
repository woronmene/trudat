import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/cron/marketplace-cleanup - Scheduled marketplace cleanup
// This endpoint should be called by a cron job or external scheduler
export async function POST(request: NextRequest) {
  try {
    // Verify the request is from an authorized source (optional security)
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.CRON_SECRET_TOKEN;
    
    if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();

    console.log(`[${now.toISOString()}] Starting marketplace cleanup...`);

    // 1. Update expired listings (past end date) to 'expired' status
    const expiredListings = await prisma.pollListing.updateMany({
      where: { 
        status: 'active', 
        endDate: { lt: now } 
      },
      data: { status: 'expired' }
    });

    console.log(`Updated ${expiredListings.count} expired listings`);

    // 2. Auto-delist listings that have passed their delist date
    const autoDelistedListings = await prisma.pollListing.updateMany({
      where: { 
        status: 'expired', 
        delistDate: { lt: now } 
      },
      data: { status: 'delisted' }
    });

    console.log(`Auto-delisted ${autoDelistedListings.count} listings after 72 hours`);

    // 3. Clean up transaction records for sold items
    const soldListings = await prisma.pollListing.findMany({
      where: { status: 'sold' },
      include: {
        transactions: true,
        bids: true
      }
    });

    let cleanedTransactions = 0;
    let cleanedBids = 0;

    for (const listing of soldListings) {
      // Archive transaction data for sold items
      if (listing.transactions.length > 0) {
        const successfulTransaction = listing.transactions.find(t => t.status === 'completed');
        if (successfulTransaction) {
          // Remove sensitive payment data
          await prisma.marketplaceTransaction.update({
            where: { id: successfulTransaction.id },
            data: {
              paymentReference: null, // Remove payment reference for privacy
            }
          });

          // Delete failed/cancelled transactions
          const deletedTransactions = await prisma.marketplaceTransaction.deleteMany({
            where: {
              listingId: listing.id,
              status: { in: ['pending', 'disputed', 'refunded'] }
            }
          });
          cleanedTransactions += deletedTransactions.count;
        }
      }

      // Archive bid data (keep only winning bid)
      if (listing.bids.length > 0) {
        const highestBid = listing.bids.reduce((prev, current) => 
          (prev.bidAmount > current.bidAmount) ? prev : current
        );
        
        const deletedBids = await prisma.pollBid.deleteMany({
          where: {
            listingId: listing.id,
            id: { not: highestBid.id }
          }
        });
        cleanedBids += deletedBids.count;
      }
    }

    console.log(`Cleaned up ${cleanedTransactions} transactions and ${cleanedBids} bids for sold listings`);

    const result = {
      success: true,
      timestamp: now.toISOString(),
      expiredListings: expiredListings.count,
      autoDelistedListings: autoDelistedListings.count,
      processedSoldListings: soldListings.length,
      cleanedTransactions,
      cleanedBids,
      message: 'Marketplace cleanup completed successfully'
    };

    console.log(`[${now.toISOString()}] Marketplace cleanup completed:`, result);

    return NextResponse.json(result);

  } catch (error) {
    console.error('Marketplace cleanup cron error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to cleanup marketplace listings',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

// GET /api/cron/marketplace-cleanup - Health check for the cron job
export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: 'healthy',
    endpoint: '/api/cron/marketplace-cleanup',
    description: 'Marketplace cleanup cron job endpoint',
    timestamp: new Date().toISOString()
  });
}
