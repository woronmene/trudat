import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSafeServerSession } from '@/lib/safe-session';

export async function POST(request: NextRequest) {
  const session = await getSafeServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { adId } = await request.json();

  if (!adId) {
    return NextResponse.json({ error: 'Ad ID is required' }, { status: 400 });
  }

  try {
    // Find the ad and verify ownership
    const ad = await prisma.bannerAd.findUnique({
      where: { id: adId },
      include: { paymentIntent: true }
    });

    if (!ad) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    if (ad.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if payment is completed
    if (ad.paymentStatus !== 'paid') {
      return NextResponse.json({ error: 'Payment required before submission' }, { status: 400 });
    }

    // Update status to pending for admin review
    const updatedAd = await prisma.bannerAd.update({
      where: { id: adId },
      data: {
        status: 'pending'
      }
    });

    return NextResponse.json({ 
      success: true, 
      status: updatedAd.status,
      message: 'Ad submitted for review' 
    });
  } catch (error) {
    console.error('Error submitting ad for review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
