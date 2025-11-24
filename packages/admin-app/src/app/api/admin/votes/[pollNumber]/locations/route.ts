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
    const t = startTimer(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL);
    const guard = await requireAnyRole([...ROLE_SETS.SUPER]);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, outcome: 'FORBIDDEN', req: request, metadata: { pollNumber } });
      incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, 'FORBIDDEN', { pollNumber });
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

    // Get vote locations for this poll
    const locations = await prisma.voteLocation.findMany({
      where: {
        vote: {
          pollNumber: pollNumber
        }
      },
      include: {
        vote: {
          include: {
            option: {
              select: {
                text: true
              }
            }
          }
        }
      }
    });

    const formattedLocations = locations.map(location => ({
      id: location.id,
      latitude: location.latitude,
      longitude: location.longitude,
      country: location.country,
      city: location.city,
      region: location.region,
      option: location.vote.option
    }));

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, targetType: 'POLL', targetId: poll.id, outcome: 'SUCCESS', req: request, metadata: { pollNumber } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, 'SUCCESS', { pollNumber });
    recordTimer(t, { pollNumber });
    return NextResponse.json(formattedLocations);
  } catch (error) {
    console.error('Error fetching vote locations:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_BY_POLL, 'ERROR');
    return jsonError('Failed to fetch vote locations', 500);
  }
} 