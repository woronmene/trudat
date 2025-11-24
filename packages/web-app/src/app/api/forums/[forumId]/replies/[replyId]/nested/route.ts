import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await request.json();
    const { forumId, replyId } = await params;

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    // Check if parent reply exists
    const parentReply = await prisma.forumReply.findUnique({
      where: { id: replyId },
      include: {
        forumPost: true
      }
    });

    if (!parentReply) {
      return NextResponse.json({ error: 'Parent reply not found' }, { status: 404 });
    }

    // Verify the parent reply belongs to the correct forum
    if (parentReply.forumPostId !== forumId) {
      return NextResponse.json({ error: 'Invalid forum' }, { status: 400 });
    }

    // Create the nested reply
    const nestedReply = await prisma.forumReply.create({
      data: {
        content: content.trim(),
        authorId: session.user.id,
        forumPostId: forumId,
        parentReplyId: replyId,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      }
    });

    return NextResponse.json(nestedReply);
  } catch (error) {
    console.error('Error creating nested reply:', error);
    return NextResponse.json(
      { error: 'Failed to create nested reply' },
      { status: 500 }
    );
  }
}
