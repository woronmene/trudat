import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'public',
        status: 'live',
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
        options: {
          include: {
            votes: true,
          },
        },
        _count: {
          select: {
            votes: true,
            comments: true,
          },
        },
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Calculate option percentages
    const totalVotes = poll._count.votes;
    const optionsWithPercentages = poll.options.map(option => ({
      id: option.id,
      text: option.text,
      votes: option.votes.length,
      percentage: totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0,
    }));

    // Generate embed data
    const embedData = {
      pollId: poll.id,
      title: poll.title,
      description: poll.description,
      creator: poll.user,
      options: optionsWithPercentages,
      totalVotes,
      totalComments: poll._count.comments,
      createdAt: poll.createdAt,
      endDate: poll.endDate,
      status: poll.status,
      visibility: poll.visibility,
    };

    // Set CORS headers for embedding
    const headers = new Headers();
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Content-Type', 'application/json');

    return new NextResponse(JSON.stringify(embedData), { headers });
  } catch (error) {
    console.error('Error generating embed data:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function OPTIONS() {
  // Handle preflight requests for CORS
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');
  headers.set('Access-Control-Max-Age', '86400'); // 24 hours

  return new NextResponse(null, { headers });
} 