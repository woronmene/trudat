import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const { forumId } = await params;
    
    const relatedPosts = await prisma.forumPost.findMany({
      where: {
        poll: {
          secureHash: forumId
        }
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true
          }
        }
      }
    });

    return NextResponse.json({ relatedPosts });
  } catch (error) {
    console.error('Error fetching related posts:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 