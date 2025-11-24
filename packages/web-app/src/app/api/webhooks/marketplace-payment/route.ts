import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { notifySaleCompleted, notifyPurchaseCompleted, notifyPayoutScheduled } from '@/lib/marketplace-notifications';

// POST /api/webhooks/marketplace-payment - Handle payment completion webhooks
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Verify webhook signature (implement based on your payment provider)
    // const signature = request.headers.get('stripe-signature');
    // const isValid = verifyWebhookSignature(body, signature);
    // if (!isValid) {
    //   return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    // }

    const { 
      paymentIntentId, 
      status, 
      transactionId, 
      amount, 
      metadata 
    } = body;

    if (status !== 'succeeded') {
      return NextResponse.json({ error: 'Payment not successful' }, { status: 400 });
    }

    // Find the transaction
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
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    if (transaction.status === 'completed') {
      return NextResponse.json({ message: 'Transaction already completed' });
    }

    // Start a transaction to ensure atomicity
    await prisma.$transaction(async (tx) => {
      // Update transaction status
      await tx.marketplaceTransaction.update({
        where: { id: transactionId },
        data: {
          status: 'completed',
          paymentReference: paymentIntentId,
          transactionDate: new Date()
        }
      });

      // Update listing status
      await tx.pollListing.update({
        where: { id: transaction.listingId },
        data: { status: 'sold' }
      });

      // Transfer poll ownership to buyer
      const poll = await tx.poll.findFirst({
        where: { secureHash: transaction.listing.pollId }
      });

      if (poll) {
        await tx.poll.update({
          where: { id: poll.id },
          data: { userId: transaction.buyerId }
        });
      }

      // Create seller payout record
      await tx.sellerPayout.create({
        data: {
          sellerId: transaction.sellerId,
          transactionId: transaction.id,
          amount: transaction.sellerPayout,
          status: 'pending',
          currency: 'USD',
          paymentMethod: 'platform_wallet',
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
          adminNotes: 'Automatically created after successful transaction'
        }
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          adminId: 'system',
          action: 'MARKETPLACE_TRANSACTION_COMPLETED',
          targetType: 'MARKETPLACE_TRANSACTION',
          targetId: transactionId,
          details: {
            transactionAmount: transaction.transactionAmount,
            platformFee: transaction.platformFee,
            sellerPayout: transaction.sellerPayout,
            buyerId: transaction.buyerId,
            sellerId: transaction.sellerId,
            listingId: transaction.listingId
          }
        }
      });
    });

    // Get poll title for notifications
    const poll = await prisma.poll.findFirst({
      where: { secureHash: transaction.listing.pollId },
      select: { title: true }
    });

    const pollTitle = poll?.title || 'Unknown Poll';

    // Send notifications
    await Promise.all([
      notifySaleCompleted(transactionId, pollTitle, transaction.transactionAmount, transaction.sellerId, transaction.buyerId),
      notifyPurchaseCompleted(transactionId, pollTitle, transaction.transactionAmount, transaction.buyerId),
      notifyPayoutScheduled(transactionId, pollTitle, transaction.sellerPayout, transaction.sellerId)
    ]);

    return NextResponse.json({ 
      success: true, 
      message: 'Transaction completed successfully',
      transactionId 
    });

  } catch (error) {
    console.error('Error processing marketplace payment webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
