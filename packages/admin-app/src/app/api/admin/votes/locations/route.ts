import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { ADMIN_ACTIONS, ROLE_SETS } from '@/lib/admin-constants';
import { startTimer, recordTimer, incrementCounter } from '@/lib/metrics';
import { jsonError } from '@/lib/jsonError';

export async function GET(request: NextRequest) {
  try {
    const t = startTimer(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST);
    const guard = await requireAnyRole([...ROLE_SETS.SUPER]);
    if (!guard.allowed) {
      await writeAudit({ adminId: guard.admin?.id || null, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, outcome: 'FORBIDDEN', req: request });
      incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, 'FORBIDDEN');
      recordTimer(t);
      return jsonError('Forbidden', 403);
    }

    // Get all vote locations
    const locations = await prisma.voteLocation.findMany({
      include: {
        vote: {
          include: {
            poll: {
              select: {
                id: true,
                secureHash: true,
                title: true
              }
            },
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
      pollNumber: location.vote.poll.secureHash,
      pollTitle: location.vote.poll.title,
      option: location.vote.option
    }));

    await writeAudit({ adminId: guard.admin.id, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, outcome: 'SUCCESS', req: request, metadata: { count: formattedLocations.length } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, 'SUCCESS', { count: formattedLocations.length });
    recordTimer(t, { count: formattedLocations.length });
    return NextResponse.json(formattedLocations);
  } catch (error) {
    console.error('Error fetching vote locations:', error);
    await writeAudit({ adminId: null, action: ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, outcome: 'ERROR', req: request, metadata: { message: (error as any)?.message } });
    incrementCounter(ADMIN_ACTIONS.ADMIN_VOTE_LOCATIONS_LIST, 'ERROR');
    return jsonError('Failed to fetch vote locations', 500);
  }
} 