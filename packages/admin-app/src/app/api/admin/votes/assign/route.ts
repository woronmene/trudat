import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { userId, pollNumber, optionId, latitude, longitude, reason } = await req.json();
  if (!userId || !pollNumber || !optionId || typeof latitude !== 'number' || typeof longitude !== 'number' || !reason) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const poll = await prisma.poll.findFirst({ where: { secureHash: pollNumber } });
  if (!poll) return NextResponse.json({ error: 'Poll not found' }, { status: 404 });

  // Create a new vote (we do not delete votes per platform policy)
  const vote = await prisma.vote.create({
    data: {
      userId,
      pollNumber: poll.secureHash,
      optionId,
      latitude,
      longitude,
      metadata: {
        adminAssigned: true,
        assignedBy: admin.id,
        reason
      }
    }
  });

  await prisma.voteLocation.create({
    data: {
      voteId: vote.id,
      latitude,
      longitude,
    }
  });

  await writeAudit({ adminId: admin.id, action: 'ADMIN_VOTE_ASSIGN', outcome: 'SUCCESS', metadata: { userId, pollNumber, optionId } });
  return NextResponse.json({ success: true, voteId: vote.id });
}
