import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { voteId, action, reason } = await req.json();
  if (!voteId || !action || !reason || !['remove','flag','restore'].includes(action)) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // Do not delete votes. Update metadata with moderation status.
  const moderationStatus = action === 'remove' ? 'REMOVED' : action === 'flag' ? 'FLAGGED' : 'RESTORED';

  const vote = await prisma.vote.update({
    where: { id: voteId },
    data: {
      metadata: {
        moderation: {
          status: moderationStatus,
          reason,
          updatedBy: admin.id,
          updatedAt: new Date().toISOString(),
        }
      }
    }
  });

  await writeAudit({ adminId: admin.id, action: 'ADMIN_VOTE_MODERATE', targetType: 'VOTE', targetId: voteId, outcome: 'SUCCESS', metadata: { status: moderationStatus } });
  return NextResponse.json({ success: true, voteId: vote.id, status: moderationStatus });
}
