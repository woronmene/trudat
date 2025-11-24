import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const MAX_TITLE = 300;
const MAX_BODY = 40000;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content } = await request.json();
    if (!title || title.length === 0) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    if (title.length > MAX_TITLE) {
      return NextResponse.json({ error: `Title exceeds ${MAX_TITLE} characters` }, { status: 400 });
    }
    if (content && content.length > MAX_BODY) {
      return NextResponse.json({ error: `Body exceeds ${MAX_BODY} characters` }, { status: 400 });
    }

    const { forumId } = await params; // poll secureHash

    // Find poll and forum
    const poll = await prisma.poll.findUnique({ where: { secureHash: forumId } });
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const forum = await prisma.forum.findFirst({
      where: { posts: { some: { pollNumber: forumId } } },
      select: { id: true }
    });

    if (!forum) {
      return NextResponse.json({ error: 'Forum not found for this poll' }, { status: 404 });
    }

    const post = await prisma.forumPost.create({
      data: {
        title,
        content: content || '',
        userId: session.user.id,
        forumId: forum.id,
        pollNumber: forumId,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      include: {
        user: { select: { id: true, username: true } }
      }
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error creating forum post:', error);
    return NextResponse.json({ error: 'Failed to create forum post' }, { status: 500 });
  }
}
