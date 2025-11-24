import { NextRequest, NextResponse } from 'next/server';
import { getSafeServerSession } from '@/lib/safe-session';
import { prisma } from '@/lib/prisma';
import { createPaymentIntent } from '@/lib/unified-payment';

// POST /api/marketplace/transactions/[id]/pay - create payment intent for accepted bid
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSafeServerSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tx = await prisma.marketplaceTransaction.findUnique({ where: { id: params.id } });
    if (!tx || tx.buyerId !== session.user.id || tx.status !== 'pending') {
      return NextResponse.json({ error: 'Transaction not available' }, { status: 400 });
    }

    const payment = await createPaymentIntent({
      userId: session.user.id,
      amount: tx.transactionAmount,
      currency: 'USD',
      type: 'marketplace_purchase',
      paymentMethod: 'stripe',
      metadata: {
        listingId: tx.listingId,
        sellerId: tx.sellerId,
        platformFee: tx.platformFee,
        sellerPayout: tx.sellerPayout,
        transactionId: tx.id
      }
    });

    if (!payment.success) {
      return NextResponse.json({ error: payment.error }, { status: 500 });
    }

    await prisma.marketplaceTransaction.update({
      where: { id: tx.id },
      data: { paymentReference: payment.paymentIntentId }
    });

    return NextResponse.json({ success: true, clientSecret: payment.clientSecret, paymentIntentId: payment.paymentIntentId });
  } catch (error) {
    console.error('Error starting payment for transaction', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


