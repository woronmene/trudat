import prisma from './prisma';
// Using BannerAd type from Prisma instead of custom Ad type
import type { BannerAd, User } from '@prisma/client';
import { getBannerImageUrl } from './banner-s3';

export async function getAdsWithDetails() {
  const adsRaw = await prisma.bannerAd.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      admin: true
    }
  });

  // Map BannerAd fields to AdManagement Ad type
  const ads = adsRaw.map(ad => ({
    id: ad.id,
    title: ad.title,
    imageUrl: getBannerImageUrl(ad.imageUrl, ad.s3Key || undefined),
    videoUrl: null, // BannerAd doesn't support video yet
    targetUrl: ad.linkUrl,
    status: ad.status,
    approvalStatus: ad.status === 'active' ? 'approved' : ad.status,
    startDate: ad.startDate,
    endDate: ad.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Default to 1 year if no end date
    budget: ad.amount || 0,
    spent: 0, // Not implemented yet
    impressions: ad.impressions,
    clicks: ad.clicks,
    adType: ad.adType,
    dimensions: { width: 728, height: 90 }, // Standard banner size
    platformRestrictions: ad.userLevels,
    adImpressions: [], // Not implemented yet
    user: {
      name: ad.user ? `${ad.user.firstName || ''} ${ad.user.lastName || ''}`.trim() || ad.user.username : 'Platform',
      email: ad.user?.email ?? 'platform@trudat.com'
    }
  }));

  return ads;
}

// Get active ads for rotation
export async function getActiveAds(userLevel: string = 'bronze', geoRegion?: string) {
  try {
    const now = new Date();
    
    const adsRaw = await prisma.bannerAd.findMany({
      where: {
        status: 'active',
        startDate: { lte: now },
        AND: [
          {
            OR: [
              { endDate: null },
              { endDate: { gte: now } }
            ]
          },
          {
            OR: [
              { isGlobal: true },
              { geoRegions: { has: geoRegion || 'US' } }
            ]
          },
          {
            OR: [
              { userLevels: { isEmpty: true } },
              { userLevels: { has: userLevel } }
            ]
          }
        ]
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ],
      include: {
        user: true,
        admin: true
      }
    });

    // Map BannerAd fields to Ad type
    const ads = adsRaw.map(ad => ({
      id: ad.id,
      title: ad.title,
      imageUrl: getBannerImageUrl(ad.imageUrl, ad.s3Key || undefined),
      videoUrl: null, // BannerAd doesn't support video yet
      targetUrl: ad.linkUrl,
      status: ad.status,
      approvalStatus: ad.status === 'active' ? 'approved' : ad.status,
      startDate: ad.startDate,
      endDate: ad.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Default to 1 year if no end date
      budget: ad.amount || 0,
      spent: 0, // Not implemented yet
      impressions: ad.impressions,
      clicks: ad.clicks,
      adType: ad.adType,
      dimensions: { width: 728, height: 90 }, // Standard banner size
      platformRestrictions: ad.userLevels,
      adImpressions: [], // Not implemented yet
      user: {
        name: ad.user ? `${ad.user.firstName || ''} ${ad.user.lastName || ''}`.trim() || ad.user.username : 'Platform',
        email: ad.user?.email ?? 'platform@trudat.com'
      }
    }));

    return ads;
  } catch (error) {
    console.error('Error fetching active ads from database:', error);
    // Return fallback platform banners if database fails
    return [
      {
        id: 'platform-1',
        title: 'TruDat Platform Banner 1',
        imageUrl: '/ads/banner-1.jpg',
        targetUrl: 'https://trudat.ai',
        status: 'active',
        approvalStatus: 'approved',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        budget: 0,
        spent: 0,
        impressions: 0,
        clicks: 0,
        adType: 'platform',
        dimensions: { width: 728, height: 90 },
        platformRestrictions: [],
        adImpressions: [],
        user: {
          name: 'Platform',
          email: 'platform@trudat.com'
        }
      },
      {
        id: 'platform-2',
        title: 'TruDat Platform Banner 2',
        imageUrl: '/ads/banner-2.jpg',
        targetUrl: 'https://trudat.ai',
        status: 'active',
        approvalStatus: 'approved',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        budget: 0,
        spent: 0,
        impressions: 0,
        clicks: 0,
        adType: 'platform',
        dimensions: { width: 728, height: 90 },
        platformRestrictions: [],
        adImpressions: [],
        user: {
          name: 'Platform',
          email: 'platform@trudat.com'
        }
      },
      {
        id: 'platform-3',
        title: 'TruDat Platform Banner 3',
        imageUrl: '/ads/banner-3.jpg',
        targetUrl: 'https://trudat.ai',
        status: 'active',
        approvalStatus: 'approved',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        budget: 0,
        spent: 0,
        impressions: 0,
        clicks: 0,
        adType: 'platform',
        dimensions: { width: 728, height: 90 },
        platformRestrictions: [],
        adImpressions: [],
        user: {
          name: 'Platform',
          email: 'platform@trudat.com'
        }
      },
      {
        id: 'platform-4',
        title: 'TruDat Platform Banner 4',
        imageUrl: '/ads/banner-4.jpg',
        targetUrl: 'https://trudat.ai',
        status: 'active',
        approvalStatus: 'approved',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        budget: 0,
        spent: 0,
        impressions: 0,
        clicks: 0,
        adType: 'platform',
        dimensions: { width: 728, height: 90 },
        platformRestrictions: [],
        adImpressions: [],
        user: {
          name: 'Platform',
          email: 'platform@trudat.com'
        }
      }
    ];
  }
}

// Track ad impression
export async function trackAdImpression(adId: string) {
  await prisma.bannerAd.update({
    where: { id: adId },
    data: {
      impressions: { increment: 1 }
    }
  });
}

// Track ad click
export async function trackAdClick(adId: string) {
  await prisma.bannerAd.update({
    where: { id: adId },
    data: {
      clicks: { increment: 1 },
      ctr: { increment: 0.001 } // Simple CTR calculation
    }
  });
} 