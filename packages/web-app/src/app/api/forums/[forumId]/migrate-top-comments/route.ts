import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function migrateTopCommentsForForum(forumId: string) {
  // Find poll and forum post
  const poll = await prisma.poll.findUnique({
    where: { secureHash: forumId },
    select: { id: true, title: true, description: true, secureHash: true, userId: true }
  });

  if (!poll) {
    return { status: 404 as const, body: { error: 'Poll not found' } };
  }

  const forumPost = await prisma.forumPost.findFirst({
    where: { pollNumber: poll.secureHash },
    select: { id: true }
  });

  if (!forumPost) {
    return { status: 404 as const, body: { error: 'Forum not found for this poll' } };
  }

  // Check if migration has likely already been performed
  const existingMigrated = await prisma.forumReply.count({
    where: {
      postId: forumPost.id,
      content: { startsWith: '[Migrated from comments]' }
    }
  });

  if (existingMigrated > 0) {
    return { status: 200 as const, body: { migrated: 0, message: 'Top comments already migrated' } };
  }

  // Get TOP 10 most active parent comments with replies, and include up to 3 replies each
  const topComments = await prisma.comment.findMany({
    where: {
      pollNumber: poll.secureHash,
      parentId: null
    },
    include: {
      replies: {
        include: { user: { select: { id: true, username: true } } },
        orderBy: { createdAt: 'asc' }
      },
      user: { select: { id: true, username: true } },
      _count: { select: { replies: true } }
    },
    orderBy: [
      { _count: { replies: 'desc' } },
      { createdAt: 'desc' }
    ],
    take: 10
  });

  const mainReplies: Array<any> = [];
  const nestedReplies: Array<any> = [];

  for (const comment of topComments) {
    mainReplies.push({
      content: `[Migrated from comments] ${comment.content}`,
      authorId: comment.userId,
      postId: forumPost.id,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt
    });

    const topReplies = (comment.replies || []).slice(0, 3);
    for (const reply of topReplies) {
      nestedReplies.push({
        content: `[Migrated reply] ${reply.content}`,
        authorId: reply.userId,
        postId: forumPost.id,
        createdAt: reply.createdAt,
        updatedAt: reply.updatedAt
      });
    }
  }

  let created = 0;
  if (mainReplies.length > 0) {
    const res = await prisma.forumReply.createMany({ data: mainReplies });
    created += res.count;
  }
  if (nestedReplies.length > 0) {
    const res2 = await prisma.forumReply.createMany({ data: nestedReplies });
    created += res2.count;
  }

  return { status: 200 as const, body: { migrated: created, message: 'Top comments migrated' } };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { forumId } = await params; // this is pollNumber (secureHash)
    const result = await migrateTopCommentsForForum(forumId);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Error migrating top comments:', error);
    return NextResponse.json({ error: 'Failed to migrate top comments' }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { forumId } = await params;
    const result = await migrateTopCommentsForForum(forumId);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Error migrating top comments:', error);
    return NextResponse.json({ error: 'Failed to migrate top comments' }, { status: 500 });
  }
}
