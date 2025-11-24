import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// GET /api/admin/marketplace/transactions/[id] - Get specific transaction
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    
    const transaction = await prisma.marketplaceTransaction.findUnique({
      where: { id },
      include: {
        listing: true, // Don't include poll directly
        buyer: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true,
            createdAt: true
          }
        },
        seller: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true,
            createdAt: true
          }
        }
      }
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Get poll by secureHash
    const poll = await prisma.poll.findFirst({
      where: { secureHash: transaction.listing.pollId },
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

    const enrichedTransaction = {
      ...transaction,
      listing: {
        ...transaction.listing,
        poll: poll || null
      }
    };

    return NextResponse.json({
      success: true,
      transaction: enrichedTransaction
    });

  } catch (error) {
    console.error('Error fetching transaction:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transaction' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/marketplace/transactions/[id] - Update transaction
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { allowed, admin } = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    if (!allowed || !admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const data = await request.json();

    const transaction = await prisma.marketplaceTransaction.findUnique({
      where: { id }
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Validate split override data
    if (data.adminOverride) {
      const { customPlatformFee, customSellerPayout, reason } = data;
      
      if (!customPlatformFee || !customSellerPayout || !reason) {
        return NextResponse.json(
          { error: 'Custom platform fee, seller payout, and reason are required for override' },
          { status: 400 }
        );
      }

      const totalAmount = customPlatformFee + customSellerPayout;
      if (Math.abs(totalAmount - transaction.transactionAmount) > 0.01) {
        return NextResponse.json(
          { error: 'Custom platform fee and seller payout must equal transaction amount' },
          { status: 400 }
        );
      }
    }

    const updatedTransaction = await prisma.marketplaceTransaction.update({
      where: { id: id },
      data: {
        ...data,
        adminOverrideBy: data.adminOverride ? admin.id : undefined,
        adminOverrideAt: data.adminOverride ? new Date() : undefined
      },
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
      }
    });

    // Get poll by secureHash
    const poll = await prisma.poll.findFirst({
      where: { secureHash: updatedTransaction.listing.pollId },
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

    const enrichedTransaction = {
      ...updatedTransaction,
      listing: {
        ...updatedTransaction.listing,
        poll: poll || null
      }
    };

    // Log audit trail
    await writeAudit({
      adminId: admin.id,
      action: 'MARKETPLACE_TRANSACTION_UPDATED',
      targetType: 'MARKETPLACE_TRANSACTION',
      targetId: id,
      outcome: 'SUCCESS',
      metadata: {
        changes: data,
        originalTransaction: transaction
      }
    });

    return NextResponse.json({
      success: true,
      transaction: enrichedTransaction
    });

  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/marketplace/transactions/[id] - Cancel/refund transaction
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { allowed, admin } = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);
    
    if (!allowed || !admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const { reason } = await request.json();

    if (!reason) {
      return NextResponse.json(
        { error: 'Reason is required for transaction cancellation' },
        { status: 400 }
      );
    }

    const transaction = await prisma.marketplaceTransaction.findUnique({
      where: { id: id }
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (transaction.status === 'completed') {
      return NextResponse.json(
        { error: 'Cannot cancel completed transaction. Use dispute resolution instead.' },
        { status: 400 }
      );
    }

    const updatedTransaction =       await prisma.marketplaceTransaction.update({
        where: { id: id },
        data: {
          status: 'refunded',
          disputeReason: reason,
          disputeResolvedAt: new Date()
        }
      });

    // Log audit trail
    await writeAudit({
      adminId: admin.id,
      action: 'MARKETPLACE_TRANSACTION_CANCELLED',
      outcome: 'SUCCESS',
      targetType: 'MARKETPLACE_TRANSACTION',
      targetId: id,
      metadata: {
        reason,
        originalStatus: transaction.status,
        transactionAmount: transaction.transactionAmount
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Transaction cancelled successfully',
      transaction: updatedTransaction
    });

  } catch (error) {
    console.error('Error cancelling transaction:', error);
    return NextResponse.json(
      { error: 'Failed to cancel transaction' },
      { status: 500 }
    );
  }
}
