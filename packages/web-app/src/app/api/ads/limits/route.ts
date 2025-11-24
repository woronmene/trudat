import { NextRequest, NextResponse } from 'next/server';
import { getSafeServerSession } from '@/lib/safe-session';
import prisma from '@/lib/prisma';

const USER_LEVEL_LIMITS = {
  BRONZE: { maxAds: 1, maxActiveAds: 1 },
  SILVER: { maxAds: 3, maxActiveAds: 2 },
  GOLD: { maxAds: 5, maxActiveAds: 3 },
  PLATINUM: { maxAds: 10, maxActiveAds: 5 },
};

export async function GET(_request: NextRequest) {
  const session = await getSafeServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userLevel = (session.user as any).userLevel || 'BRONZE';
  const limits = USER_LEVEL_LIMITS[userLevel.toUpperCase() as keyof typeof USER_LEVEL_LIMITS] || USER_LEVEL_LIMITS.BRONZE;

  // Calculate current ad counts
  const currentAds = await prisma.bannerAd.count({
    where: { userId: session.user.id }
  });

  const currentActiveAds = await prisma.bannerAd.count({
    where: { 
      userId: session.user.id,
      status: 'active'
    }
  });

  return NextResponse.json({
    maxAds: limits.maxAds,
    maxActiveAds: limits.maxActiveAds,
    userLevel: userLevel,
    currentAds,
    currentActiveAds,
    canCreateMore: currentAds < limits.maxAds,
    canActivateMore: currentActiveAds < limits.maxActiveAds
  });
}
