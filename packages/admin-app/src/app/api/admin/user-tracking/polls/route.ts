import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS);
    const guard = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'AnalyticsAdmin']);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    // Get all polls with basic info for dropdown
    const polls = await prisma.poll.findMany({
      select: {
        id: true,
        secureHash: true,
        title: true,
        status: true,
        createdAt: true,
        voteCount: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 100 // Limit to recent polls
    });

    const formattedPolls = polls.map(poll => ({
      id: poll.id,
      userPollNumber: poll.secureHash,
      title: poll.title,
      status: poll.status,
      createdAt: poll.createdAt,
      voteCount: poll.voteCount
    }));

    await writeAudit({ 
      adminId: guard.admin.id, 
      action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { count: formattedPolls.length } 
    });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, 'SUCCESS', { count: formattedPolls.length });
    recordTimer(t, { count: formattedPolls.length });
    return NextResponse.json(formattedPolls);
  } catch (error) {
    console.error('Error fetching polls:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USER_TRACKING_POLLS, 'ERROR');
    return jsonError('Failed to fetch polls', 500);
  }
}
