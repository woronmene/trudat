import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/bookmarks - Get user's bookmarks
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Poll bookmarks
    const pollBookmarks = await prisma.bookmark.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        poll: {
          select: {
            title: true,
            description: true,
            secureHash: true,
            createdAt: true,
            user: {
              select: {
                username: true,
              },
            },
            _count: {
              select: {
                votes: true,
                comments: true,
              },
            },
          },
        },
      },
    });

    // Forum bookmarks (if model exists in schema)
    let forumBookmarks: any[] = [];
    try {
      forumBookmarks = await (prisma as any).forumBookmark.findMany({
        where: { userId: session.user.id },
        include: {
          forum: {
            select: {
              id: true,
              title: true,
              description: true,
              createdAt: true,
              posts: {
                select: { pollNumber: true },
                take: 1
              }
            }
          }
        }
      });
    } catch (e) {
      // ForumBookmark may not exist; ignore
      console.warn('Could not fetch forum bookmarks:', e);
    }

    // Normalize to a single array with discriminated shape
    const normalizedPolls = pollBookmarks.map((b: any) => ({ ...b, poll: b.poll }));
    const normalizedForums = forumBookmarks.map((b: any) => ({ ...b, forum: {
      id: b.forum.id,
      title: b.forum.title,
      description: b.forum.description,
      createdAt: b.forum.createdAt,
      // best-effort: attach poll reference when available
      poll: b.forum.posts?.[0]?.pollNumber ? { secureHash: b.forum.posts[0].pollNumber } : undefined,
    }}));

    return NextResponse.json([...normalizedPolls, ...normalizedForums]);
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookmarks' },
      { status: 500 }
    );
  }
}

// POST /api/bookmarks - Add a poll bookmark
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const pollNumber = body?.pollNumber as string | undefined;
    const forumId = body?.forumId as string | undefined;

    if (!pollNumber && !forumId) {
      return NextResponse.json(
        { error: 'pollNumber or forumId is required' },
        { status: 400 }
      );
    }

    if (pollNumber) {
      // Bookmark a poll
      const poll = await prisma.poll.findFirst({ where: { secureHash: pollNumber } });
      if (!poll) {
        return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
      }

      // Check if bookmark already exists
      const existingBookmark = await prisma.bookmark.findFirst({
        where: { userId: session.user.id, pollNumber }
      });

      if (existingBookmark) {
        return NextResponse.json({ error: 'Poll already bookmarked' }, { status: 409 });
      }

      const bookmark = await prisma.bookmark.create({
        data: { 
          userId: session.user.id, 
          pollNumber,
          forumId: null // Explicitly set to null for poll bookmarks
        },
        include: {
          poll: {
            select: {
              title: true,
              description: true,
              secureHash: true,
              createdAt: true,
              user: { select: { username: true } },
            },
          },
        },
      });
      return NextResponse.json(bookmark);
    }

    // Bookmark a forum (using poll hash to find the forum)
    try {
      // Find the forum by poll number (poll hash)
      const forumPost = await prisma.forumPost.findFirst({
        where: { pollNumber: forumId! },
        include: {
          forum: {
            select: { id: true, title: true, description: true, createdAt: true }
          }
        }
      });
      
      if (!forumPost || !forumPost.forum) {
        return NextResponse.json({ error: 'Forum not found for this poll' }, { status: 404 });
      }

      // Check if forum bookmark already exists
      const existingForumBookmark = await (prisma as any).forumBookmark.findFirst({
        where: { userId: session.user.id, forumId: forumPost.forum.id }
      });

      if (existingForumBookmark) {
        return NextResponse.json({ error: 'Forum already bookmarked' }, { status: 409 });
      }

      const forumBookmark = await (prisma as any).forumBookmark.create({
        data: {
          userId: session.user.id,
          forumId: forumPost.forum.id, // Use the actual forum ID
        },
        include: {
          forum: {
            select: { id: true, title: true, description: true, createdAt: true }
          }
        }
      });
      return NextResponse.json(forumBookmark);
    } catch (e) {
      console.error('Forum bookmark creation error:', e);
      return NextResponse.json({ 
        error: 'Failed to create forum bookmark',
        details: e instanceof Error ? e.message : 'Unknown error'
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error creating bookmark:', error);
    return NextResponse.json(
      { error: 'Failed to create bookmark' },
      { status: 500 }
    );
  }
}

// DELETE /api/bookmarks - Remove a poll bookmark
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const pollNumber = body?.pollNumber as string | undefined;
    const forumId = body?.forumId as string | undefined;

    if (!pollNumber && !forumId) {
      return NextResponse.json(
        { error: 'pollNumber or forumId is required' },
        { status: 400 }
      );
    }

    if (pollNumber) {
      const deletedCount = await prisma.bookmark.deleteMany({
        where: { userId: session.user.id, pollNumber },
      });
      
      if (deletedCount.count === 0) {
        return NextResponse.json({ error: 'Bookmark not found' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true });
    }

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

      await (prisma as any).forumBookmark.deleteMany({
        where: { userId: session.user.id, forumId: forumPost.forum.id },
      });
      return NextResponse.json({ success: true });
    } catch (e) {
      console.error('Forum bookmark deletion error:', e);
      return NextResponse.json({ 
        error: 'Failed to delete forum bookmark',
        details: e instanceof Error ? e.message : 'Unknown error'
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    return NextResponse.json(
      { error: 'Failed to delete bookmark' },
      { status: 500 }
    );
  }
} 