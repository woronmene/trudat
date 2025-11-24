import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { notifyDisputeResolved } from '@/lib/marketplace-notifications';

// GET /api/admin/marketplace/disputes/[id] - Get dispute details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin', 'SupportAdmin']);

    const dispute = await prisma.marketplaceDispute.findUnique({
      where: { id: params.id },
      include: {
        transaction: {
          include: {
            listing: {
              include: {
                seller: { select: { id: true, username: true, email: true } }
              }
            },
            buyer: { select: { id: true, username: true, email: true } }
          }
        }
      }
    });

    if (!dispute) {
      return NextResponse.json(
        { error: 'Dispute not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      dispute
    });

  } catch (error) {
    console.error('Error fetching dispute:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/marketplace/disputes/[id] - Resolve dispute
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin', 'SupportAdmin']);
    const { resolution, reason, refundAmount, platformFeeAdjustment } = await request.json();

    if (!resolution || !reason) {
      return NextResponse.json(
        { error: 'Resolution and reason are required' },
        { status: 400 }
      );
    }

    const validResolutions = ['buyer_wins', 'seller_wins', 'partial_refund', 'no_action'];
    if (!validResolutions.includes(resolution)) {
      return NextResponse.json(
        { error: 'Invalid resolution type' },
        { status: 400 }
      );
    }

    const dispute = await prisma.marketplaceDispute.findUnique({
      where: { id: params.id },
      include: {
        transaction: {
          include: {
            listing: {
              include: {
                seller: { select: { id: true, username: true } }
              }
            },
            buyer: { select: { id: true, username: true } }
          }
        }
      }
    });

    if (!dispute) {
      return NextResponse.json(
        { error: 'Dispute not found' },
        { status: 404 }
      );
    }

    if (dispute.status !== 'open') {
      return NextResponse.json(
        { error: 'Dispute is not open for resolution' },
        { status: 400 }
      );
    }

    // Start transaction for atomicity
    await prisma.$transaction(async (tx) => {
      // Update dispute
      await tx.marketplaceDispute.update({
        where: { id: params.id },
        data: {
          status: 'resolved',
          resolution,
          resolutionReason: reason,
          resolvedBy: admin.id,
          resolvedAt: new Date(),
          refundAmount: refundAmount || 0,
          platformFeeAdjustment: platformFeeAdjustment || 0
        }
      });

      // Update transaction based on resolution
      let newTransactionStatus = 'completed';
      if (resolution === 'buyer_wins') {
        newTransactionStatus = 'refunded';
      } else if (resolution === 'partial_refund') {
        newTransactionStatus = 'partially_refunded';
      }

      await tx.marketplaceTransaction.update({
        where: { id: dispute.transactionId },
        data: {
          status: newTransactionStatus,
          disputeResolution: resolution,
          disputeResolvedAt: new Date(),
          disputeResolvedBy: admin.id,
          refundAmount: refundAmount || 0,
          platformFeeAdjustment: platformFeeAdjustment || 0
        }
      });

      // If buyer wins, transfer poll ownership back to seller
      if (resolution === 'buyer_wins') {
        const poll = await tx.poll.findFirst({
          where: { secureHash: dispute.transaction.listing.pollId }
        });

        if (poll) {
          await tx.poll.update({
            where: { id: poll.id },
            data: { userId: dispute.transaction.sellerId }
          });
        }

        // Update listing status back to active
        await tx.pollListing.update({
          where: { id: dispute.transaction.listingId },
          data: { status: 'active' }
        });
      }

      // Create audit log
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: 'MARKETPLACE_DISPUTE_RESOLVED',
          targetType: 'MARKETPLACE_DISPUTE',
          targetId: params.id,
          details: {
            resolution,
            reason,
            refundAmount,
            platformFeeAdjustment,
            transactionId: dispute.transactionId,
            buyerId: dispute.transaction.buyerId,
            sellerId: dispute.transaction.sellerId
          }
        }
      });
    });

    // Get poll title for notification
    const poll = await prisma.poll.findFirst({
      where: { secureHash: dispute.transaction.listing.pollId },
      select: { title: true }
    });

    const pollTitle = poll?.title || 'Unknown Poll';

    // Send notifications
    await notifyDisputeResolved(
      dispute.transactionId,
      pollTitle,
      `${resolution}: ${reason}`,
      dispute.transaction.buyerId,
      dispute.transaction.sellerId
    );

    return NextResponse.json({
      success: true,
      message: 'Dispute resolved successfully',
      resolution,
      refundAmount: refundAmount || 0
    });

  } catch (error) {
    console.error('Error resolving dispute:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
