import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notifyDisputeCreated } from '@/lib/marketplace-notifications';

// POST /api/marketplace/disputes - Create a new dispute
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { transactionId, reason, description, evidence } = await request.json();

    if (!transactionId || !reason || !description) {
      return NextResponse.json(
        { error: 'Transaction ID, reason, and description are required' },
        { status: 400 }
      );
    }

    // Verify the user is involved in this transaction
    const transaction = await prisma.marketplaceTransaction.findUnique({
      where: { id: transactionId },
      include: {
        listing: {
          include: {
            seller: { select: { id: true, username: true } }
          }
        },
        buyer: { select: { id: true, username: true } }
      }
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (transaction.buyerId !== session.user.id && transaction.sellerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You are not authorized to dispute this transaction' },
        { status: 403 }
      );
    }

    if (transaction.status !== 'completed') {
      return NextResponse.json(
        { error: 'Only completed transactions can be disputed' },
        { status: 400 }
      );
    }

    // Check if dispute already exists
    const existingDispute = await prisma.marketplaceDispute.findFirst({
      where: { transactionId }
    });

    if (existingDispute) {
      return NextResponse.json(
        { error: 'A dispute already exists for this transaction' },
        { status: 400 }
      );
    }

    // Create the dispute
    const dispute = await prisma.marketplaceDispute.create({
      data: {
        transactionId,
        createdBy: session.user.id,
        reason,
        description,
        evidence: evidence || [],
        status: 'open',
        createdAt: new Date()
      }
    });

    // Update transaction status
    await prisma.marketplaceTransaction.update({
      where: { id: transactionId },
      data: { 
        status: 'disputed',
        disputeReason: reason,
        disputeCreatedAt: new Date()
      }
    });

    // Get poll title for notification
    const poll = await prisma.poll.findFirst({
      where: { secureHash: transaction.listing.pollId },
      select: { title: true }
    });

    const pollTitle = poll?.title || 'Unknown Poll';

    // Send notifications to both parties
    await notifyDisputeCreated(
      transactionId,
      pollTitle,
      reason,
      transaction.buyerId,
      transaction.sellerId
    );

    // Create audit log
    await prisma.auditLog.create({
      data: {
        adminId: 'system',
        action: 'MARKETPLACE_DISPUTE_CREATED',
        targetType: 'MARKETPLACE_DISPUTE',
        targetId: dispute.id,
        details: {
          transactionId,
          createdBy: session.user.id,
          reason,
          description,
          buyerId: transaction.buyerId,
          sellerId: transaction.sellerId
        }
      }
    });

    return NextResponse.json({
      success: true,
      dispute: {
        id: dispute.id,
        transactionId: dispute.transactionId,
        reason: dispute.reason,
        status: dispute.status,
        createdAt: dispute.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating dispute:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/marketplace/disputes - Get disputes for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { createdBy: session.user.id },
        { 
          transaction: {
            OR: [
              { buyerId: session.user.id },
              { sellerId: session.user.id }
            ]
          }
        }
      ]
    };

    if (status) {
      where.status = status;
    }

    const [disputes, total] = await Promise.all([
      prisma.marketplaceDispute.findMany({
        where,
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
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.marketplaceDispute.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      disputes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching disputes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
