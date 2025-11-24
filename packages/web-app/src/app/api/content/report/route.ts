import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Helper to validate MongoDB ObjectId
const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

// Submit a content report
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, contentId, reason } = await req.json();

    if (!type || !contentId || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate type
    if (!['poll', 'comment'].includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    // Check if content exists and get the content creator's user ID
    let content;
    let reportedUserId: string | undefined;
    
    switch (type) {
      case 'poll':
        // Accept either poll.id (ObjectId) or poll.secureHash
        {
          const orClauses: any[] = [];
          if (isValidObjectId(contentId)) {
            orClauses.push({ id: contentId });
          }
          orClauses.push({ secureHash: contentId });
          content = await prisma.poll.findFirst({
            where: { OR: orClauses },
            select: { id: true, userId: true }
          });
        }
        if (content) {
          reportedUserId = content.userId;
        }
        break;
      case 'comment':
        content = await prisma.comment.findUnique({ 
          where: { id: contentId },
          select: { id: true, userId: true }
        });
        if (content) {
          reportedUserId = content.userId;
        }
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid content type' },
          { status: 400 }
        );
    }

    if (!content || !reportedUserId) {
      return NextResponse.json(
        { error: 'Content not found' },
        { status: 404 }
      );
    }

    // Check if user has already reported this content
    const existingReport = await prisma.contentReport.findFirst({
      where: {
        AND: [
          { reporterId: session.user.id },
          { type },
          { content: contentId }
        ],
      },
    });

    if (existingReport) {
      return NextResponse.json(
        { error: 'You have already reported this content' },
        { status: 400 }
      );
    }

    // Create report
    const report = await prisma.contentReport.create({
      data: {
        reporterId: session.user.id,
        reportedId: reportedUserId,
        type,
        content: contentId,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      },
    });

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error creating content report:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Get reports for a user's content
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const contentType = searchParams.get('type');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (contentType) {
      where.type = contentType;
    }
    if (status) {
      where.status = status;
    }

    // Get reports for user's content
    const [reports, total] = await Promise.all([
      prisma.contentReport.findMany({
        where: {
          reporterId: session.user.id,
          ...where
        },
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              email: true
            }
          },
          reported: {
            select: {
              id: true,
              username: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.contentReport.count({
        where: {
          reporterId: session.user.id,
          ...where
        }
      })
    ]);

    return NextResponse.json({
      reports,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 