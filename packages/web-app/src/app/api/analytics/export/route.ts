import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber, startDate, endDate, format } = await request.json();

    if (!pollNumber || !startDate || !endDate || !format) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Check if user has access to this poll's analytics
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check access permissions
    const isCreator = poll.userId === session.user.id;
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = session.user.userLevel;
    
    // Access control:
    // 1. Poll creators can access their own polls (any level)
    // 2. Platinum users can access their own polls AND anonymous polls (but not other creators' non-anonymous polls)
    // 3. Gold users can only access their own polls (not anonymous polls)
    const canAccess = isCreator || (isAnonymousPoll && userLevel?.toLowerCase() === 'platinum');
    
    if (!canAccess) {
      return NextResponse.json({ error: 'Access denied. Analytics are only available to poll creators at the appropriate subscription levels.' }, { status: 403 });
    }

    // Get creator information separately to avoid phoneVerified error
    const creator = await prisma.user.findUnique({
      where: { id: poll.userId },
      select: {
        id: true,
        username: true,
        email: true
      }
    });

    // Fetch analytics data
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Ensure start date is before end date
    const actualStart = start < end ? start : end;
    const actualEnd = start < end ? end : start;

    // Get vote data
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: poll.secureHash,
        createdAt: {
          gte: actualStart,
          lte: actualEnd,
        }
      },
      select: {
        id: true,
        optionId: true,
        userId: true,
        createdAt: true,
        pollNumber: true
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Fetch option data separately to avoid ObjectId conversion issues
    const optionIds = [...new Set(votes.map(vote => vote.optionId))];
    const options = await prisma.option.findMany({
      where: {
        id: { in: optionIds }
      },
      select: {
        id: true,
        text: true,
        color: true
      }
    });

    // Fetch user data separately to avoid phoneVerified field issues
    const userIds = [...new Set(votes.map(vote => vote.userId))];
    const users = await prisma.user.findMany({
      where: {
        id: { in: userIds }
      },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true
      }
    });

    // Create maps for quick lookup
    const optionMap = new Map(options.map(option => [option.id, option]));
    const userMap = new Map(users.map(user => [user.id, user]));

    // Combine votes with their options and user data
    const votesWithOptions = votes
      .filter(vote => vote.optionId) // Only include votes with valid optionId
      .map(vote => ({
      ...vote,
      option: optionMap.get(vote.optionId) || null,
      user: userMap.get(vote.userId) || null
      }))
      .filter(vote => vote.option !== null); // Filter out votes with missing options

    // Group votes by user and get their latest vote (unique votes logic)
    const userLatestVotes = new Map<string, any>();
    
    votesWithOptions.forEach(vote => {
      const userId = vote.userId;
      if (!userLatestVotes.has(userId) || 
          vote.createdAt > userLatestVotes.get(userId).createdAt) {
        userLatestVotes.set(userId, vote);
      }
    });

    // Get unique votes (latest vote per user)
    const uniqueVotes = Array.from(userLatestVotes.values());
    
    // Calculate unique votes data directly instead of making an API call
    const uniqueVoters = uniqueVotes.length;
    
    // Calculate option vote counts from unique votes
    const optionVoteCounts = new Map();
    uniqueVotes.forEach(vote => {
      const optionText = vote.option.text;
      optionVoteCounts.set(optionText, (optionVoteCounts.get(optionText) || 0) + 1);
    });
    
    const totalUniqueVotes = uniqueVotes.length;
    const optionsData = Array.from(optionVoteCounts.entries()).map(([text, votes]) => ({
      text,
      votes,
      percentage: totalUniqueVotes > 0 ? (votes / totalUniqueVotes) * 100 : 0
    }));

    // Fetch demographics data
    let demographicsData = null;
    try {
      const demographicsResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/analytics/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollNumber,
          query: {
            filters: {
              dateRange: {
                start: actualStart.toISOString(),
                end: actualEnd.toISOString()
              }
            },
            groupBy: ['gender'],
            sortBy: { field: 'count', order: 'desc' }
          }
        })
      });
      
      if (demographicsResponse.ok) {
        const genderData = await demographicsResponse.json();
        const ageResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/analytics/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pollNumber,
            query: {
              filters: {
                dateRange: {
                  start: actualStart.toISOString(),
                  end: actualEnd.toISOString()
                }
              },
              groupBy: ['ageRange'],
              sortBy: { field: 'count', order: 'desc' }
            }
          })
        });
        
        if (ageResponse.ok) {
          const ageData = await ageResponse.json();
          demographicsData = {
            gender: genderData.results || [],
            age: ageData.results || []
          };
        }
      }
    } catch (error) {
    }

    // Calculate time-based analytics
    const timeDistribution = new Map();
    uniqueVotes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      timeDistribution.set(date, (timeDistribution.get(date) || 0) + 1);
    });

    const sortedDates = Array.from(timeDistribution.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    // Calculate engagement metrics
    const peakActivity = sortedDates.reduce((max, current) => 
      current.count > max.count ? current : max, { date: '', count: 0 }
    );

    const averageDailyVotes = totalUniqueVotes / Math.max(sortedDates.length, 1);

    // Prepare export data
    const exportData = {
      poll: {
        pollNumber: poll.secureHash,
        title: poll.title,
        description: poll.description,
        createdAt: poll.createdAt,
        endDate: poll.endDate,
        creator: creator ? { id: creator.id, name: creator.username, email: creator.email } : null,
      },
      timeRange: {
        start: actualStart,
        end: actualEnd,
      },
      summary: {
        totalVotes: totalUniqueVotes,
        uniqueVoters: uniqueVoters,
        options: optionsData,
      },
      analytics: {
        demographics: demographicsData,
        timeDistribution: sortedDates,
        engagement: {
          peakActivity,
          averageDailyVotes: Math.round(averageDailyVotes * 100) / 100,
          totalDays: sortedDates.length,
          activeDays: sortedDates.filter(d => d.count > 0).length
        }
      },
      votes: uniqueVotes.map(vote => ({
        id: vote.id,
        optionText: vote.option.text,
        optionColor: vote.option.color,
        createdAt: vote.createdAt,
        userId: vote.userId,
        userName: vote.user?.username || 'Anonymous',
      })),
      exportInfo: {
        exportedAt: new Date(),
        exportedBy: session.user.username || session.user.email,
        format: format,
      },
    };

    let responseData: string;
    let contentType: string;
    let filename: string;

    switch (format) {
      case 'csv':
        responseData = generateCSV(exportData);
        contentType = 'text/csv';
        filename = `poll-${pollNumber}-analytics-${new Date().toISOString().split('T')[0]}.csv`;
        break;
      
      case 'json':
        responseData = JSON.stringify(exportData, null, 2);
        contentType = 'application/json';
        filename = `poll-${pollNumber}-analytics-${new Date().toISOString().split('T')[0]}.json`;
        break;
      
      case 'pdf':
        // For PDF, we'll return a simple text representation
        // In a real implementation, you'd use a PDF library like puppeteer or jsPDF
        responseData = generatePDFText(exportData);
        contentType = 'text/plain';
        filename = `poll-${pollNumber}-analytics-${new Date().toISOString().split('T')[0]}.txt`;
        break;
      
      default:
        return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
    }

    return new NextResponse(responseData, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateCSV(data: any): string {
  const lines: string[] = [];
  
  // Header
  lines.push('Poll Analytics Export');
  lines.push(`Poll: ${data.poll.title} (${data.poll.pollNumber})`);
  lines.push(`Time Range: ${data.timeRange.start.toISOString()} to ${data.timeRange.end.toISOString()}`);
  lines.push(`Total Votes: ${data.summary.totalVotes}`);
  lines.push(`Unique Voters: ${data.summary.uniqueVoters}`);
  lines.push('');
  
  // Summary
  lines.push(`VOTE DISTRIBUTION: ${data.poll.title}`);
  lines.push('Option,Votes,Percentage');
  data.summary.options.forEach((option: any) => {
    lines.push(`"${option.text}",${option.votes},${option.percentage.toFixed(1)}%`);
  });
  lines.push('');
  
  // Demographics
  if (data.analytics.demographics) {
    lines.push('DEMOGRAPHICS - GENDER');
    lines.push('Gender,Count,Percentage');
    data.analytics.demographics.gender.forEach((item: any) => {
      const percentage = data.summary.totalVotes > 0 ? (item.count / data.summary.totalVotes * 100).toFixed(1) : '0.0';
      lines.push(`"${item.gender}",${item.count},${percentage}%`);
    });
    lines.push('');
    
    lines.push('DEMOGRAPHICS - AGE GROUPS');
    lines.push('Age Range,Count,Percentage');
    data.analytics.demographics.age.forEach((item: any) => {
      const percentage = data.summary.totalVotes > 0 ? (item.count / data.summary.totalVotes * 100).toFixed(1) : '0.0';
      lines.push(`"${item.ageRange}",${item.count},${percentage}%`);
    });
    lines.push('');
  }
  
  // Time Distribution
  lines.push('TIME DISTRIBUTION');
  lines.push('Date,Votes');
  data.analytics.timeDistribution.forEach((item: any) => {
    lines.push(`"${item.date}",${item.count}`);
  });
  lines.push('');
  
  // Engagement Metrics
  lines.push('ENGAGEMENT METRICS');
  lines.push('Metric,Value');
  lines.push(`Peak Activity Date,"${data.analytics.engagement.peakActivity.date}"`);
  lines.push(`Peak Activity Votes,${data.analytics.engagement.peakActivity.count}`);
  lines.push(`Average Daily Votes,${data.analytics.engagement.averageDailyVotes}`);
  
  return lines.join('\n');
}