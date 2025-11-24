import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AnalyticsCacheService } from '@/lib/analytics-cache-service';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has access to analytics
    if (!['GOLD', 'PLATINUM'].includes(session.user.userLevel)) {
      return NextResponse.json(
        { error: 'Upgrade to Gold or Platinum to access this feature' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { pollNumber, locationFilter, filterMode, targetDate } = body;

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    // Validate poll exists and user has access
    const poll = await prisma.poll.findFirst({
      where: { 
        secureHash: pollNumber
      },
      select: {
        id: true,
        userId: true,
        isAnonymous: true,
        secureHash: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check access: poll creator, admin, or anonymous poll with Platinum
    const canAccess = 
      poll.userId === session.user.id || 
      session.user.role === 'ADMIN' ||
              (poll.isAnonymous && session.user.userLevel?.toLowerCase() === 'platinum');

    if (!canAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Use the date provided or default to today
    const date = targetDate ? new Date(targetDate) : new Date();

    // Generate cache key
    const cacheKey = AnalyticsCacheService.generateCacheKey({
      pollNumber: poll.secureHash,
      locationFilter: locationFilter || null,
      filterMode: filterMode || 'include',
      targetDate: date
    });

    // Check if cache already exists
    const existingCache = await prisma.analyticsCache.findUnique({
      where: { cacheKey }
    });

    if (existingCache) {
      // Update last accessed time
      await prisma.analyticsCache.update({
        where: { cacheKey },
        data: { 
          lastAccessed: new Date(),
          accessCount: { increment: 1 }
        }
      });

      return NextResponse.json({ 
        success: true, 
        message: 'Cache already exists',
        fromCache: true 
      });
    }

    // Generate new cache
    const analytics = await AnalyticsCacheService.getAnalytics({
      pollNumber: poll.secureHash,
      locationFilter: locationFilter || null,
      filterMode: filterMode || 'include',
      targetDate: date
    });

    // Cache the result with on-demand flag
    await prisma.analyticsCache.create({
      data: {
        cacheKey,
        pollNumber: poll.secureHash,
        locationFilter: locationFilter || null,
        filterMode: filterMode || 'include',
        targetDate: date,
        totalVotes: analytics.totalVotes,
        totalUniqueVotes: analytics.totalUniqueVotes,
        sentimentChanges: analytics.sentimentChanges,
        optionsBreakdown: analytics.options,
        ageBreakdown: analytics.ageBreakdown,
        genderBreakdown: analytics.genderBreakdown,
        isOnDemand: true, // Mark as on-demand cache
        lastAccessed: new Date(),
        accessCount: 1
      }
    });
    return NextResponse.json({ 
      success: true, 
      message: 'Cache generated successfully',
      fromCache: false,
      analytics
    });

  } catch (error) {
    console.error('Error generating on-demand cache:', error);
    return NextResponse.json(
      { error: 'Failed to generate cache' },
      { status: 500 }
    );
  }
} 