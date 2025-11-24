import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Parser } from 'json2csv';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { categories, includeTrends } = await request.json();

    // Get categories with their counts
    const categoriesData = await prisma.category.findMany({
      where: {
        id: {
          in: categories
        }
      }
    });

    // Get trends if requested
    let trendsData: any[] = [];
    if (includeTrends) {
      const now = new Date();
      const startDate = new Date();
      startDate.setMonth(now.getMonth() - 1); // Last month's data

      // Note: Since Poll model doesn't have a categoryId field, we can't filter by category
      // This will return all polls in the date range. If you need category-specific trends,
      // you'll need to add a categoryId field to the Poll model.
      const polls = await prisma.poll.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: now
          }
        },
        select: {
          id: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      // Group by date (no category filtering possible)
      const trendsByDate = polls.reduce((acc, poll) => {
        const date = poll.createdAt.toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = { 
            date, 
            polls: 0 
          };
        }
        acc[date].polls++;
        return acc;
      }, {} as Record<string, { date: string; polls: number }>);

      trendsData = Object.values(trendsByDate);
    }

    // Prepare data for CSV
    const categoriesFields = [
      'id',
      'name',
      'description',
      'createdAt',
      'updatedAt'
    ];

    const categoriesDataForCsv = categoriesData.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt
    }));

    const categoriesParser = new Parser({ fields: categoriesFields });
    const categoriesCsv = categoriesParser.parse(categoriesDataForCsv);

    let trendsCsv = '';
    if (includeTrends && trendsData.length > 0) {
      const trendsFields = [
        'date',
        'polls'
      ];
      const trendsParser = new Parser({ fields: trendsFields });
      trendsCsv = '\n\nTrends Data\n' + trendsParser.parse(trendsData);
    }

    const csv = categoriesCsv + trendsCsv;

    // Return CSV file
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="categories-export-${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (error) {
    console.error('Error exporting categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 