import prisma from './prisma';
import { Ad } from '@/types/ads';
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
  const ads: Ad[] = adsRaw.map(ad => ({
    id: ad.id,
    title: ad.title,
    imageUrl: getBannerImageUrl(ad.imageUrl, ad.s3Key),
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

// Get active ads for rotation with proper priority system
export async function getActiveAds(userLevel: string = 'bronze', geoRegion?: string) {
  try {
    const now = new Date();
    
    // Get all active ads with proper filtering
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
      include: {
        user: true,
        admin: true,
        paymentIntent: true
      }
    });

    // Sort ads by priority system:
    // 1. Paid user ads (highest priority)
    // 2. Platform ads (fallback)
    // Within each group, sort by priority field, then by creation date
    const sortedAds = adsRaw.sort((a, b) => {
      // First, prioritize paid user ads over platform ads
      const aIsPaidUserAd = a.adType === 'paid' && a.paymentStatus === 'paid';
      const bIsPaidUserAd = b.adType === 'paid' && b.paymentStatus === 'paid';
      
      if (aIsPaidUserAd && !bIsPaidUserAd) return -1;
      if (!aIsPaidUserAd && bIsPaidUserAd) return 1;
      
      // Within same type, sort by priority (higher number = higher priority)
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      
      // Finally, sort by creation date (newer first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // Map BannerAd fields to Ad type
    const userAds: Ad[] = sortedAds.map(ad => ({
      id: ad.id,
      title: ad.title,
      imageUrl: getBannerImageUrl(ad.imageUrl, ad.s3Key),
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

    // Platform banners are fallback ads with lower priority
    // They only show when there are no paid user ads available
    const platformBanners: Ad[] = [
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
        priority: 50, // Medium-high priority for platform ads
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
        priority: 50, // Medium-high priority for platform ads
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
        priority: 50, // Medium-high priority for platform ads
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
        priority: 50, // Medium-high priority for platform ads
        dimensions: { width: 728, height: 90 },
        platformRestrictions: [],
        adImpressions: [],
        user: {
          name: 'Platform',
          email: 'platform@trudat.com'
        }
      }
    ];

    // Combine user ads with platform banners
    const allAds = [...userAds, ...platformBanners];
    
    // Sort all ads by priority (higher number = higher priority)
    const finalAds = allAds.sort((a, b) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority; // Higher priority first
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Newer first
    });
    
    return finalAds;

  } catch (error) {
    console.error('Error fetching active ads:', error);
    // Return platform banners as fallback on error
    return [
      {
        id: 'platform-fallback',
        title: 'TruDat Platform',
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
        priority: 50, // Medium-high priority for platform ads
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