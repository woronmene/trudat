import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSafeServerSession } from '@/lib/safe-session';

export async function GET(_request: NextRequest) {
  const session = await getSafeServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ads = await prisma.bannerAd.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  const serialized = ads.map(ad => ({
    id: ad.id,
    title: ad.title,
    description: ad.description || '',
    imageUrl: ad.imageUrl,
    linkUrl: ad.linkUrl,
    status: ad.status,
    paymentStatus: ad.paymentStatus,
    amount: ad.amount || 0,
    currency: ad.currency,
    impressions: ad.impressions,
    clicks: ad.clicks,
    ctr: ad.ctr,
    startDate: ad.startDate.toISOString(),
    endDate: ad.endDate ? ad.endDate.toISOString() : null,
    createdAt: ad.createdAt.toISOString(),
    placements: (ad.description || '').split(',').filter(Boolean),
  }));

  return NextResponse.json({ ads: serialized });
}