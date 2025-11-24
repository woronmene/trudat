import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_USERS_LIST);
    const guard = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin', 'FinanceAdmin']);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_USERS_LIST, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_USERS_LIST, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden - Admin access required', 403);
    }

    // Get users with their last vote location
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        userLevel: true,
        phoneVerified: true,
        votes: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            latitude: true,
            longitude: true,
            pollNumber: true,
            createdAt: true,
            poll: {
              select: {
                title: true
              }
            }
          }
        }
      },
      orderBy: { username: 'asc' }
    });

    // Format the response
    const formattedUsers = users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      userLevel: user.userLevel,
      phoneVerified: user.phoneVerified,
      lastVoteLocation: user.votes.length > 0 ? {
        latitude: user.votes[0].latitude,
        longitude: user.votes[0].longitude,
        pollNumber: user.votes[0].pollNumber,
        pollTitle: user.votes[0].poll.title,
        createdAt: user.votes[0].createdAt
      } : null
    }));

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_USERS_LIST, outcome: 'SUCCESS', req: request, metadata: { count: formattedUsers.length } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USERS_LIST, 'SUCCESS', { count: formattedUsers.length });
    recordTimer(t, { count: formattedUsers.length });
    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_USERS_LIST, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_USERS_LIST, 'ERROR');
    return jsonError('Failed to fetch users', 500);
  }
} 