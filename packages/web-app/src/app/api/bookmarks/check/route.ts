import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Debug: Log session user details
    console.log('Session user for bookmark check:', {
      id: (session.user as any)?.id,
      email: (session.user as any)?.email,
      name: (session.user as any)?.name
    });

    // Resolve a reliable Mongo ObjectId for the user
    let userId = (session.user as any).id as string | undefined;
    const userEmail = (session.user as any).email as string | undefined;
    const isValidObjectId = (val?: string) => !!val && /^[a-fA-F0-9]{24}$/.test(val);

    if (!isValidObjectId(userId) && userEmail) {
      try {
        const user = await prisma.user.findFirst({ where: { email: userEmail }, select: { id: true } });
        if (user?.id && isValidObjectId(user.id)) {
          userId = user.id;
        }
      } catch (err) {
        console.error('Failed to resolve userId by email for bookmark check', { userEmail, err });
      }
    }

    if (!isValidObjectId(userId)) {
      console.error('Invalid or missing userId in session for bookmark check', { sessionUser: session.user });
      return NextResponse.json({ error: 'Invalid session user' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber') || searchParams.get('pollId');
    const forumId = searchParams.get('forumId');

    if (!pollNumber && !forumId) {
      return NextResponse.json({ error: 'pollNumber or forumId is required' }, { status: 400 });
    }

    if (pollNumber) {
      // Check poll bookmark status (no need to verify poll existence here)
      try {
        const bookmark = await prisma.bookmark.findFirst({
          where: { userId: userId!, pollNumber },
        });
        return NextResponse.json({ isBookmarked: !!bookmark });
      } catch (e) {
        console.error('Poll bookmark check error:', { userId, pollNumber, error: e });
        return NextResponse.json({ 
          error: 'Failed to check poll bookmark',
          details: e instanceof Error ? e.message : 'Unknown error'
        }, { status: 500 });
      }
    }

    // Check forum bookmark status (using poll hash to find the forum)
    try {
      // Find the forum by poll number (poll hash)
      const forumPost = await prisma.forumPost.findFirst({
        where: { pollNumber: forumId! },
        include: {
          forum: {
            select: { id: true }
          }
        }
      });
      
      if (!forumPost || !forumPost.forum) {
        return NextResponse.json({ error: 'Forum not found for this poll' }, { status: 404 });
      }

      const fb = await (prisma as any).forumBookmark.findFirst({
        where: { userId: userId!, forumId: forumPost.forum.id }
      });
      return NextResponse.json({ isBookmarked: !!fb });
    } catch (e) {
      console.error('Forum bookmark check error:', { userId, forumId, error: e });
      
      // Handle specific Prisma errors more gracefully
      return NextResponse.json({ 
        error: 'Failed to check forum bookmark',
        details: e instanceof Error ? e.message : 'Unknown error'
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error checking bookmark (outer catch):', error);
    return NextResponse.json({
      error: 'Failed to check bookmark',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
} 