import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdminAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request, undefined, 'polls.reactivate');
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const polls = await prisma.poll.findMany({
      where: {
        status: 'archived'
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true,
          }
        }
      },
      orderBy: {
        updatedAt: 'desc', // Most recently archived first
      },
    });

    // Format the response to include subscription history
    const formattedPolls = polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      userPollNumber: poll.secureHash,
      createdAt: poll.createdAt,
      archivedAt: poll.updatedAt, // Assuming updatedAt is when it was archived
      voteCount: poll.voteCount,
      commentCount: poll.commentCount,
      user: poll.user,
      subscriptionHistory: [
        {
          tierName: poll.user.userLevel,
          archivedAt: poll.updatedAt,
          reason: 'Subscription downgrade'
        }
      ]
    }));

    return NextResponse.json({ polls: formattedPolls });
  } catch (error) {
    console.error('Error fetching archived polls:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
