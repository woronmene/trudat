import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST);
    const guard = await requireAnyRole([...ROLE_SETS.SUPER]);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    // Get vote statistics for all polls
    const stats = await prisma.option.findMany({
      select: {
        id: true,
        text: true,
        votes: true,
        poll: {
          select: {
            id: true,
            secureHash: true,
            title: true
          }
        }
      }
    });

    const formattedStats = stats.map(stat => ({
      optionId: stat.id,
      optionText: stat.text,
      pollNumber: stat.poll.secureHash,
      pollTitle: stat.poll.title,
      voteCount: stat.votes.length,
      percentage: (stat.votes.length / stats.reduce((acc, curr) => acc + curr.votes.length, 0)) * 100
    }));

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, outcome: 'SUCCESS', req: request, metadata: { count: formattedStats.length } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, 'SUCCESS', { count: formattedStats.length });
    recordTimer(t, { count: formattedStats.length });
    return NextResponse.json(formattedStats);
  } catch (error) {
    console.error('Error fetching vote statistics:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_STATS_LIST, 'ERROR');
    return jsonError('Failed to fetch vote statistics', 500);
  }
} 