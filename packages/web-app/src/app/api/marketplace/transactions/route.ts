import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/marketplace/transactions - Get user's transactions
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const skip = (page - 1) * limit;

    // Build where clause for transactions
    const whereClause: any = {
      OR: [
        { buyerId: session.user.id },
        { sellerId: session.user.id }
      ]
    };

    if (status) {
      whereClause.status = status;
    }

    // Get transactions with related data
    const transactions = await prisma.marketplaceTransaction.findMany({
      where: whereClause,
      include: {
        listing: {
          include: {
            poll: {
              select: {
                id: true,
                title: true,
                description: true
              }
            }
          }
        },
        seller: {
          select: {
            id: true,
            username: true
          }
        },
        buyer: {
          select: {
            id: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    });

    // Get total count for pagination
    const totalCount = await prisma.marketplaceTransaction.count({
      where: whereClause
    });

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching marketplace transactions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
