import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST);
    const guard = await requireAnyRole([...ROLE_SETS.SUPER]);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    // Get vote history for all polls
    const votes = await prisma.vote.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        option: {
          select: {
            text: true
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
        createdAt: 'desc'
      }
    });

    const formattedVotes = votes.map(vote => ({
      id: vote.id,
      userId: vote.userId,
      pollNumber: vote.poll.secureHash,
      pollTitle: vote.poll.title,
      optionText: vote.option.text,
      createdAt: vote.createdAt,
      user: vote.user
    }));

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, outcome: 'SUCCESS', req: request, metadata: { count: formattedVotes.length } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, 'SUCCESS', { count: formattedVotes.length });
    recordTimer(t, { count: formattedVotes.length });
    return NextResponse.json(formattedVotes);
  } catch (error) {
    console.error('Error fetching vote history:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_HISTORY_LIST, 'ERROR');
    return jsonError('Failed to fetch vote history', 500);
  }
} 