import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { content } = await request.json();
    const { forumId } = await params;

    // Check if forum post exists
    const forumPost = await prisma.forumPost.findUnique({
      where: { id: forumId }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum discussion not found' },
        { status: 404 }
      );
    }

    // Create forum reply
    const reply = await prisma.forumReply.create({
      data: {
        postId: forumId,
        content,
        authorId: session.user.id,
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
    console.error('Error creating forum reply:', error);
    return NextResponse.json(
      { error: 'Failed to create forum reply' },
      { status: 500 }
    );
  }
} 