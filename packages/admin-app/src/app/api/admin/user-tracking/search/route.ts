import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH);
    const guard = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'AnalyticsAdmin']);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    const date = searchParams.get('date');

    if (!username) {
      return jsonError('Username is required', 400);
    }

    // Find user by username
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
        lastLoginAt: true
      }
    });

    if (!user) {
      return jsonError('User not found', 404);
    }

    // Build date filter if provided
    let dateFilter = {};
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      dateFilter = {
        timestamp: {
          gte: startDate,
          lt: endDate
        }
      };
    }

    // Get user's recent activities
    const activities = await prisma.userActivity.findMany({
      where: {
        userId: user.id,
        ...dateFilter
      },
      include: {
        poll: {
          select: {
            id: true,
            secureHash: true,
            title: true
          }
        }
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 50 // Limit to recent activities
    });

    // Get user's last known location from votes
    const lastVote = await prisma.vote.findFirst({
      where: { userId: user.id },
      include: {
        voteLocation: true,
        poll: {
          select: {
            secureHash: true,
            title: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const formattedActivities = activities.map(activity => ({
      id: activity.id,
      action: activity.action,
      pollId: activity.poll?.id,
      pollNumber: activity.poll?.secureHash,
      pollTitle: activity.poll?.title,
      latitude: activity.latitude,
      longitude: activity.longitude,
      country: activity.country,
      city: activity.city,
      region: activity.region,
      platform: activity.platform,
      timestamp: activity.timestamp,
      userAgent: activity.userAgent,
      ipAddress: activity.ipAddress
    }));

    const lastLocation = lastVote ? {
      latitude: lastVote.latitude,
      longitude: lastVote.longitude,
      country: lastVote.voteLocation?.country,
      city: lastVote.voteLocation?.city,
      region: lastVote.voteLocation?.region,
      pollNumber: lastVote.poll?.secureHash,
      pollTitle: lastVote.poll?.title,
      timestamp: lastVote.createdAt
    } : null;

    const response = {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      },
      lastLocation,
      activities: formattedActivities,
      totalActivities: activities.length
    };

    await writeAudit({ 
      adminId: guard.admin.id, 
      action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { username, date, activitiesFound: activities.length } 
    });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, 'SUCCESS', { username });
    recordTimer(t, { username });
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error searching user activities:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_SEARCH, 'ERROR');
    return jsonError('Failed to search user activities', 500);
  }
}
