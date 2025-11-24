import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ forumId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await request.json();
    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    const { forumId, replyId } = await params;

    // Verify the reply exists and belongs to the user
    const reply = await prisma.forumReply.findFirst({
      where: {
        id: replyId,
        authorId: session.user.id,
        post: {
          poll: {
            secureHash: forumId
          }
        }
      }
    });

    if (!reply) {
      return NextResponse.json(
        { error: 'Reply not found or unauthorized' },
        { status: 404 }
      );
    }

    // Check if the reply is within the 5-minute edit window
    const replyDate = new Date(reply.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - replyDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return NextResponse.json(
        { error: 'Reply can only be edited within 5 minutes of creation' },
        { status: 403 }
      );
    }

    // Update the reply
    const updatedReply = await prisma.forumReply.update({
      where: {
        id: replyId
      },
      data: {
        content
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        }
      }
    });

    return NextResponse.json(updatedReply);
  } catch (error) {
    console.error('Error updating reply:', error);
    return NextResponse.json(
      { error: 'Failed to update reply' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ forumId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { forumId, replyId } = await params;

    // Verify the reply exists and belongs to the user
    const reply = await prisma.forumReply.findFirst({
      where: {
        id: replyId,
        authorId: session.user.id,
        post: {
          poll: {
            secureHash: forumId
          }
        }
      }
    });

    if (!reply) {
      return NextResponse.json(
        { error: 'Reply not found or unauthorized' },
        { status: 404 }
      );
    }

    // Check if the reply is within the 5-minute delete window
    const replyDate = new Date(reply.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - replyDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return NextResponse.json(
        { error: 'Reply can only be deleted within 5 minutes of creation' },
        { status: 403 }
      );
    }

    // Delete the reply
    await prisma.forumReply.delete({
      where: {
        id: replyId
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting reply:', error);
    return NextResponse.json(
      { error: 'Failed to delete reply' },
      { status: 500 }
    );
  }
} 