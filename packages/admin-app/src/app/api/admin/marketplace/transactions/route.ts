import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// GET /api/admin/marketplace/transactions - Get all marketplace transactions
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [transactions, total] = await Promise.all([
      prisma.marketplaceTransaction.findMany({
        where,
        include: {
          listing: true, // Don't include poll directly
          buyer: {
            select: {
              id: true,
              username: true,
              email: true,
              userLevel: true
            }
          },
          seller: {
            select: {
              id: true,
              username: true,
              email: true,
              userLevel: true
            }
          }
        },
        orderBy: { transactionDate: 'desc' },
        skip,
        take: limit
      }),
      prisma.marketplaceTransaction.count({ where })
    ]);

    // Get poll secureHashes and fetch polls separately
    const pollHashes = transactions.map(t => String(t.listing.pollId)).filter(Boolean);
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

    // Enrich transactions with poll data
    const enrichedTransactions = transactions.map(transaction => ({
      ...transaction,
      listing: {
        ...transaction.listing,
        poll: pollMap.get(String(transaction.listing.pollId)) || null
      }
    }));

    return NextResponse.json({
      success: true,
      transactions: enrichedTransactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching marketplace transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// POST /api/admin/marketplace/transactions - Create bulk operations
export async function POST(request: NextRequest) {
  try {
    const { allowed, admin } = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    
    if (!allowed || !admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const { action, transactionIds, data } = await request.json();

    switch (action) {
      case 'update_splits':
        return await updateTransactionSplits(admin.id, transactionIds, data);
      
      case 'process_payouts':
        return await processPayouts(admin.id, transactionIds);
      
      case 'resolve_disputes':
        return await resolveDisputes(admin.id, transactionIds, data);
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Error processing bulk operation:', error);
    return NextResponse.json(
      { error: 'Failed to process operation' },
      { status: 500 }
    );
  }
}

// Update transaction splits (admin override)
async function updateTransactionSplits(adminId: string, transactionIds: string[], data: any) {
  const { platformFee, sellerPayout, reason } = data;

  if (!platformFee || !sellerPayout || !reason) {
    return NextResponse.json(
      { error: 'Platform fee, seller payout, and reason are required' },
      { status: 400 }
    );
  }

  const totalAmount = platformFee + sellerPayout;
  if (Math.abs(totalAmount - 100) > 0.01) {
    return NextResponse.json(
      { error: 'Platform fee and seller payout must equal 100%' },
      { status: 400 }
    );
  }

  const updatedTransactions = await prisma.marketplaceTransaction.updateMany({
    where: { id: { in: transactionIds } },
    data: {
      adminOverride: true,
      adminOverrideBy: adminId,
      adminOverrideAt: new Date(),
      customPlatformFee: platformFee,
      customSellerPayout: sellerPayout
    }
  });

  // Log audit trail
  await writeAudit({
    adminId,
    action: 'MARKETPLACE_SPLIT_OVERRIDE',
    outcome: 'SUCCESS',
    targetType: 'MARKETPLACE_TRANSACTION',
    targetId: transactionIds.join(','),
    metadata: {
      platformFee,
      sellerPayout,
      reason,
      affectedTransactions: transactionIds.length
    }
  });

  return NextResponse.json({
    success: true,
    message: `Updated splits for ${updatedTransactions.count} transactions`,
    updatedCount: updatedTransactions.count
  });
}

// Process payouts for completed transactions
async function processPayouts(adminId: string, transactionIds: string[]) {
  const transactions = await prisma.marketplaceTransaction.findMany({
    where: {
      id: { in: transactionIds },
      status: 'completed'
    },
    include: {
      seller: true
    }
  });

  const payoutPromises = transactions.map(async (transaction) => {
    const payoutAmount = transaction.adminOverride 
      ? transaction.customSellerPayout || transaction.sellerPayout
      : transaction.sellerPayout;

    return prisma.sellerPayout.create({
      data: {
        sellerId: transaction.sellerId,
        transactionId: transaction.id,
        amount: payoutAmount,
        status: 'pending',
        currency: 'USD',
        paymentMethod: 'platform_wallet',
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        adminNotes: `Processed by admin ${adminId}`
      }
    });
  });

  await Promise.all(payoutPromises);

  // Log audit trail
  await writeAudit({
    adminId,
    action: 'MARKETPLACE_PAYOUT_PROCESSED',
    outcome: 'SUCCESS',
    targetType: 'MARKETPLACE_TRANSACTION',
    targetId: transactionIds.join(','),
    metadata: {
      processedTransactions: transactions.length,
      totalPayoutAmount: transactions.reduce((sum, t) => sum + (t.adminOverride ? t.customSellerPayout || t.sellerPayout : t.sellerPayout), 0)
    }
  });

  return NextResponse.json({
    success: true,
    message: `Processed payouts for ${transactions.length} transactions`
  });
}

// Resolve disputes
async function resolveDisputes(adminId: string, transactionIds: string[], data: any) {
  const { resolution, reason } = data;

  if (!resolution || !reason) {
    return NextResponse.json(
      { error: 'Resolution and reason are required' },
      { status: 400 }
    );
  }

  const updatedTransactions = await prisma.marketplaceTransaction.updateMany({
    where: { id: { in: transactionIds } },
    data: {
      disputeResolution: resolution,
      disputeResolvedAt: new Date(),
      status: resolution === 'seller_wins' ? 'completed' : 'refunded'
    }
  });

  // Log audit trail
  await writeAudit({
    adminId,
    action: 'MARKETPLACE_DISPUTE_RESOLVED',
    outcome: 'SUCCESS',
    targetType: 'MARKETPLACE_TRANSACTION',
    targetId: transactionIds.join(','),
    metadata: {
      resolution,
      reason,
      affectedTransactions: transactionIds.length
    }
  });

  return NextResponse.json({
    success: true,
    message: `Resolved disputes for ${updatedTransactions.count} transactions`
  });
}
