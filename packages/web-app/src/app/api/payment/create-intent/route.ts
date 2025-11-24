import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { adId } = await req.json();

    const ad = await prisma.discussionAd.findUnique({
      where: { id: adId },
      include: { paymentIntent: true },
    });

    if (!ad) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    if (ad.paymentIntent?.status === 'completed') {
      return NextResponse.json({ error: 'Payment already completed' }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(ad.price * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        adId,
        userId: session.user.id,
      },
    });

    await prisma.paymentIntent.update({
      where: { id: ad.paymentIntent?.id },
      data: {
        status: 'pending',
        stripePaymentIntentId: paymentIntent.id,
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 