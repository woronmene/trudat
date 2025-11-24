import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';

// GET /api/admin/marketplace/stats - Get marketplace statistics
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    
    // Get basic counts
    const [
      totalListings,
      activeListings,
      totalTransactions,
      completedTransactions,
      transactionStats,
      topSellers,
      delistedListings,
      biddingListings,
      directPurchaseListings
    ] = await Promise.all([
      prisma.pollListing.count(),
      prisma.pollListing.count({ where: { status: 'active' } }),
      prisma.marketplaceTransaction.count(),
      prisma.marketplaceTransaction.count({ where: { status: 'completed' } }),
      prisma.marketplaceTransaction.aggregate({
        where: { status: 'completed' },
        _sum: {
          transactionAmount: true,
          platformFee: true,
          sellerPayout: true
        },
        _avg: {
          transactionAmount: true
        }
      }),
      prisma.marketplaceTransaction.groupBy({
        by: ['sellerId'],
        where: { status: 'completed' },
        _sum: {
          transactionAmount: true,
          sellerPayout: true
        },
        _count: {
          id: true
        },
        orderBy: {
          _sum: {
            transactionAmount: 'desc'
          }
        },
        take: 10
      }),
      prisma.pollListing.count({ where: { status: 'delisted' } }),
      prisma.pollListing.count({ where: { listingType: 'bidding' } }),
      prisma.pollListing.count({ where: { listingType: 'direct_purchase' } })
    ]);

    // Get seller details for top sellers
    const sellerIds = topSellers.map(s => s.sellerId);
    const sellers = await prisma.user.findMany({
      where: { id: { in: sellerIds } },
      select: {
        id: true,
        username: true
      }
    });

    const sellerMap = new Map(sellers.map(s => [s.id, s.username]));

    const topSellersWithDetails = topSellers.map(seller => ({
      id: seller.sellerId,
      username: sellerMap.get(seller.sellerId) || 'Unknown',
      totalSales: seller._sum.transactionAmount || 0,
      transactionCount: seller._count.id
    }));

    const stats = {
      totalListings,
      activeListings,
      totalTransactions,
      completedTransactions,
      totalRevenue: transactionStats._sum.platformFee || 0,
      totalPayouts: transactionStats._sum.sellerPayout || 0,
      averageTransactionValue: transactionStats._avg.transactionAmount || 0,
      topSellers: topSellersWithDetails,
      delistedListings,
      biddingListings,
      directPurchaseListings
    };

    return NextResponse.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Error fetching marketplace stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch marketplace statistics' },
      { status: 500 }
    );
  }
}
