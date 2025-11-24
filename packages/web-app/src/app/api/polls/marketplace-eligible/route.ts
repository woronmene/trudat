import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get admin settings for marketplace
    const adminSettings = await prisma.adminSetting.findMany({
      where: {
        key: { in: ['marketplace.includeEndedPolls', 'marketplace.includeArchivedPolls'] }
      }
    });

    const adminIncludeEndedPolls = adminSettings.find(s => s.key === 'marketplace.includeEndedPolls')?.value === 'true';
    const adminIncludeArchivedPolls = adminSettings.find(s => s.key === 'marketplace.includeArchivedPolls')?.value === 'true';

    // Build status filter based on admin settings (default to live only)
    // Default: only live polls. Admin flags can widen this in future
    const allowedStatuses = ['live'];
    if (adminIncludeEndedPolls) allowedStatuses.push('ended');
    if (adminIncludeArchivedPolls) allowedStatuses.push('archived');

    // Only get polls that are eligible for marketplace listing
    // First, get all polls for the user
    const allPolls = await prisma.poll.findMany({
      where: {
        userId: session.user.id,
        status: { in: allowedStatuses }
      },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        endDate: true,
        secureHash: true,
        isAnonymous: true,
        commentCount: true,
        voteCount: true,
        qualityScore: true,
        user: {
          select: {
            username: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Filter out polls that have active listings
    const polls = [];
    for (const poll of allPolls) {
      const activeListing = await prisma.pollListing.findFirst({
        where: {
          pollId: poll.secureHash, // Check using secureHash, not poll ID
          status: 'active'
        }
      });
      
      if (!activeListing) {
        polls.push(poll);
      }
    }

    // Return empty array if no polls found
    if (!polls || polls.length === 0) {
      return NextResponse.json([]);
    }

    const formattedPolls = polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      description: poll.description,
      status: poll.status,
      createdAt: poll.createdAt.toISOString(),
      updatedAt: poll.updatedAt.toISOString(),
      endDate: poll.endDate?.toISOString() || null,
      secureHash: poll.secureHash,
      isAnonymous: poll.isAnonymous,
      user: {
        username: poll.user.username
      },
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      })),
      totalVotes: poll.voteCount,
      totalComments: poll.commentCount,
      qualityScore: poll.qualityScore || 0
    }));

    return NextResponse.json(formattedPolls);
  } catch (error) {
    console.error('Error fetching marketplace-eligible polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch polls' },
      { status: 500 }
    );
  }
}
