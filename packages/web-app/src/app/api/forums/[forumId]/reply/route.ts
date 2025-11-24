import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const MAX_COMMENT_LENGTH = 10000;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const content: string | undefined = body?.content;
    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }
    if (content.length > MAX_COMMENT_LENGTH) {
      return NextResponse.json({ error: `Comment exceeds ${MAX_COMMENT_LENGTH} characters` }, { status: 400 });
    }

    // Accept either forumPostId or postId
    const incomingPostId: string | undefined = body?.forumPostId || body?.postId;
    // Optional nested reply support
    const parentReplyId: string | undefined = body?.parentReplyId;

    const { forumId } = await params;

    if (!incomingPostId) {
      return NextResponse.json(
        { error: 'forumPostId is required' },
        { status: 400 }
      );
    }

    // Verify the forum post exists and belongs to this forum (poll secureHash)
    const forumPost = await prisma.forumPost.findFirst({
      where: {
        id: incomingPostId,
        pollNumber: forumId,
      }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum post not found' },
        { status: 404 }
      );
    }

    // Create the reply
    const reply = await prisma.forumReply.create({
      data: {
        content,
        authorId: session.user.id,
        postId: incomingPostId,
        parentId: parentReplyId || undefined,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Error creating reply:', error);
    return NextResponse.json(
      { error: 'Failed to create reply' },
      { status: 500 }
    );
  }
} 