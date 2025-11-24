import { NextRequest, NextResponse } from 'next/server';
import { getSafeServerSession } from '@/lib/safe-session';
import prisma from '@/lib/prisma';
import { createPaymentIntent } from '@/lib/unified-payment';

export async function POST(request: NextRequest) {
  try {
    const session = await getSafeServerSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { adId, paymentMethod = 'stripe' } = await request.json();

    if (!adId) {
      return NextResponse.json({ error: 'Ad ID is required' }, { status: 400 });
    }

    // Find the banner ad
    const ad = await prisma.bannerAd.findUnique({
      where: { id: adId },
      include: { paymentIntent: true },
    });

    if (!ad) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    // Check if user owns this ad
    if (ad.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if payment is already completed
    if (ad.paymentStatus === 'paid') {
      return NextResponse.json({ error: 'Payment already completed' }, { status: 400 });
    }

    // Check if there's already a pending payment intent
    if (ad.paymentIntent?.status === 'pending') {
      return NextResponse.json({ 
        error: 'Payment already in progress',
        clientSecret: ad.paymentIntent.stripePaymentIntentId 
      }, { status: 400 });
    }

    if (!ad.amount || ad.amount <= 0) {
      return NextResponse.json({ error: 'Invalid ad amount' }, { status: 400 });
    }

    // Use unified payment system
    const paymentResult = await createPaymentIntent({
      userId: session.user.id,
      amount: ad.amount,
      currency: ad.currency,
      type: 'banner_ad',
      paymentMethod,
      metadata: {
        adId
      }
    });

    if (!paymentResult.success) {
      return NextResponse.json({ error: paymentResult.error }, { status: 500 });
    }

    // Link payment intent to banner ad
    await prisma.paymentIntent.update({
      where: { id: paymentResult.paymentIntentId },
      data: { bannerAdId: adId }
    });

    return NextResponse.json({
      clientSecret: paymentResult.clientSecret,
      paymentIntentId: paymentResult.paymentIntentId
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
