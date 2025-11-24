import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Get user subscription level
    const user = await prisma.user.findUnique({
      where: { email },
      select: { 
        level: true,
        emailVerified: true,
        phoneVerified: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Determine subscription features based on level
    const subscriptionLevel = user.level || 'BRONZE';
    
    // BRONZE (formerly AP1) features
    const showAds = subscriptionLevel === 'BRONZE';
    const timeRangeLimit = subscriptionLevel === 'BRONZE' ? 'week' : 'year';
    
    // SILVER (formerly Bronze) features
    const canViewGeoData = subscriptionLevel === 'SILVER' || subscriptionLevel === 'GOLD' || subscriptionLevel === 'PLATINUM';
    
    // GOLD (formerly Silver) features
    const canShare = subscriptionLevel === 'GOLD' || subscriptionLevel === 'PLATINUM';
    const canShareGeoData = subscriptionLevel === 'GOLD' || subscriptionLevel === 'PLATINUM';
    
    // PLATINUM (formerly Gold) features
    const canAccessAdvancedAnalytics = subscriptionLevel === 'PLATINUM';
    const canAccessAdminFeatures = subscriptionLevel === 'PLATINUM';

    return NextResponse.json({
      subscriptionLevel,
      showAds,
      canShare,
      canViewGeoData,
      canShareGeoData,
      timeRangeLimit,
      canAccessAdvancedAnalytics,
      canAccessAdminFeatures,
      emailVerified: user.emailVerified || false,
      phoneVerified: user.phoneVerified || false
    });
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    return NextResponse.json({ error: 'Failed to fetch user subscription' }, { status: 500 });
  }
} 