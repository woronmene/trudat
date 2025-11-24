import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const t = startTimer(ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL);
    const guard = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'AnalyticsAdmin']);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, outcome: 'FORBIDDEN', req: request, metadata: { pollNumber } });
      incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, 'FORBIDDEN', { pollNumber });
      recordTimer(t, { pollNumber });
      return jsonError('Forbidden', 403);
    }
    if (!pollNumber) {
      return jsonError('Poll number is required', 400);
    }

    // Find the poll first to ensure it exists
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber }
    });

    if (!poll) {
      return jsonError('Poll not found', 404);
    }

    // Get user activities for this poll
    const activities = await prisma.userActivity.findMany({
      where: {
        pollId: poll.id
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    });

    const formattedActivities = activities.map(activity => ({
      id: activity.id,
      userId: activity.user.id,
      username: activity.user.username,
      userEmail: activity.user.email,
      pollNumber: poll.secureHash,
      pollTitle: poll.title,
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

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, targetType: 'POLL', targetId: poll.id, outcome: 'SUCCESS', req: request, metadata: { pollNumber } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, 'SUCCESS', { pollNumber });
    recordTimer(t, { pollNumber });
    return NextResponse.json(formattedActivities);
  } catch (error) {
    console.error('Error fetching user activities:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_BY_POLL, 'ERROR');
    return jsonError('Failed to fetch user activities', 500);
  }
} 