import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST);
    const guard = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'AnalyticsAdmin']);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    // Get all user activities
    const activities = await prisma.userActivity.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        },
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
      take: 1000 // Limit to prevent overwhelming response
    });

    const formattedActivities = activities.map(activity => ({
      id: activity.id,
      userId: activity.user.id,
      username: activity.user.username,
      userEmail: activity.user.email,
      pollId: activity.poll?.id,
      pollNumber: activity.poll?.secureHash,
      pollTitle: activity.poll?.title,
      action: activity.action,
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

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, outcome: 'SUCCESS', req: request, metadata: { count: formattedActivities.length } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, 'SUCCESS', { count: formattedActivities.length });
    recordTimer(t, { count: formattedActivities.length });
    return NextResponse.json(formattedActivities);
  } catch (error) {
    console.error('Error fetching user activities:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_LIST, 'ERROR');
    return jsonError('Failed to fetch user activities', 500);
  }
} 