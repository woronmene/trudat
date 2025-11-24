import { prisma } from '@/lib/prisma';

/**
 * Transfer poll ownership from one user to another and record an audit trail.
 * Idempotent: if poll already belongs to newOwnerId, it skips update but still logs.
 */
export async function transferPollOwnership(pollId: string, fromUserId: string, toUserId: string, listingId?: string) {
  // Fetch poll to confirm current owner
  const poll = await prisma.poll.findUnique({ where: { id: pollId }, select: { id: true, userId: true } });
  if (!poll) throw new Error('Poll not found');

  // Update owner if needed
  if (poll.userId !== toUserId) {
    await prisma.poll.update({ where: { id: pollId }, data: { userId: toUserId } });
  }

  // Record audit
  await prisma.auditLog.create({
    data: {
      actorId: fromUserId,
      action: 'MARKETPLACE_POLL_TRANSFER',
      entityType: 'poll',
      entityId: pollId,
      metadata: {
        fromUserId,
        toUserId,
        listingId: listingId || null,
        reason: 'Marketplace sale',
      } as any,
    }
  });

  return { success: true };
}


