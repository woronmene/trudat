import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request, undefined, 'polls.reactivate');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin } = authResult;

    const body = await request.json();
    const { pollId, userId, adminNotes } = body;

    if (!pollId || !userId) {
      return NextResponse.json({ error: 'Poll ID and User ID are required' }, { status: 400 });
    }

    // Verify the poll exists and is archived
    const poll = await prisma.poll.findFirst({
      where: {
        id: pollId,
        userId: userId,
        status: 'archived'
      },
      include: {
        user: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Archived poll not found' }, { status: 404 });
    }

    // Check if user has capacity for more active polls
    const currentActivePolls = await prisma.poll.count({
      where: {
        userId: userId,
        status: 'live'
      }
    });

    const tierLimits = {
      bronze: 1,
      silver: 3,
      gold: 10,
      platinum: 30
    };

    const userLimit = tierLimits[poll.user.userLevel as keyof typeof tierLimits] || 1;

    if (currentActivePolls >= userLimit) {
      return NextResponse.json({ 
        error: `User has reached their ${poll.user.userLevel} tier limit of ${userLimit} active polls` 
      }, { status: 400 });
    }

    // Reactivate the poll
    await prisma.poll.update({
      where: { id: pollId },
      data: { status: 'live' }
    });

    // Log the reactivation action
    await prisma.adminActionLog.create({
      data: {
        adminId: admin.id,
        action: 'POLL_REACTIVATION',
        targetType: 'Poll',
        targetId: pollId,
        details: {
          pollTitle: poll.title,
          userId: userId,
          userEmail: poll.user.email,
          adminNotes: adminNotes || 'Direct admin reactivation'
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Poll reactivated successfully'
    });
  } catch (error) {
    console.error('Error reactivating poll:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
