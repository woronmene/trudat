import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AnalyticsIndexer } from '@/lib/analytics-indexer';
import prisma from '@/lib/prisma';
import { getAnalyticsAccess, canAccessAdvancedAnalytics, canAccessThirdPartyAnalytics, getAnalyticsAccessMessage } from '@/lib/analytics-access';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;

    // Check if user has access to this poll's analytics
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        userId: true,
        status: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if user is poll creator or has appropriate access level
    const isPollCreator = session.user.id === poll.userId;
    const userLevel = session.user.userLevel?.toLowerCase();
    const isAdmin = session.user.role === 'admin';
    
    // Get poll details to check if it's anonymous
    const pollDetails = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { isAnonymous: true }
    });
    
    const isAnonymousPoll = pollDetails?.isAnonymous || false;
    
    // Get user's analytics access level
    const analyticsAccess = getAnalyticsAccess(userLevel || 'bronze');
    
    // Bronze users CANNOT access Advanced Analytics API
    if (userLevel?.toLowerCase() === 'bronze') {
      return NextResponse.json(
        { error: 'Advanced Analytics access requires Gold subscription or higher. Bronze users can access Standard Analytics on the poll details page.' },
        { status: 403 }
      );
    }
    
    // Check poll access rules for Silver/Gold/Platinum
    if (!isPollCreator && !isAdmin) {
      // For non-creators, check if they can access this specific poll
      if (isAnonymousPoll) {
        // Anonymous polls: only Platinum users can access
        if (!analyticsAccess.thirdParty) {
          return NextResponse.json(
            { error: '3rd party anonymous poll access requires Platinum subscription' },
            { status: 403 }
          );
        }
      } else {
        // Regular polls: only creators can access HeatMap/Advanced Analytics
        return NextResponse.json(
          { error: 'HeatMap and Advanced Analytics access is limited to poll creators' },
          { status: 403 }
        );
      }
    }
    
    // Check subscription level for Advanced Analytics access
    if (!canAccessAdvancedAnalytics(userLevel || 'bronze', isPollCreator, isAnonymousPoll)) {
      return NextResponse.json(
        { error: getAnalyticsAccessMessage(userLevel || 'bronze', 'advanced') },
        { status: 403 }
      );
    }

    // Get analytics data
    const analytics = await AnalyticsIndexer.getPollAnalytics(pollNumber);
    
    if (!analytics) {
      return NextResponse.json({ error: 'Analytics not available' }, { status: 404 });
    }

    // Prepare response data (privacy-safe)
    const responseData = {
      pollNumber: analytics.pollNumber,
      summary: {
        totalVotes: analytics.totalVotes || 0,
        uniqueVoters: analytics.uniqueVoters || 0,
        sentimentChanges: analytics.sentimentChanges || 0,
        volatility: analytics.volatility || 0,
        lastUpdated: analytics.lastUpdated || new Date().toISOString()
      },
      // Country breakdown for pie chart
      countries: (analytics.countries || []).map(country => ({
        country: country.country,
        region: country.region,
        totalVotes: country.totalVotes || 0,
        uniqueVoters: country.uniqueVoters || 0,
        percentage: analytics.totalVotes > 0 ? 
          (((country.totalVotes || 0) / analytics.totalVotes) * 100).toFixed(1) : '0.0'
      })),
      // Gender breakdown for grid
      genderBreakdown: analytics.genderBreakdown || { male: 0, female: 0, other: 0 },
      // Age breakdown for grid
      ageBreakdown: analytics.ageBreakdown || {
        under18: 0, age18to24: 0, age25to34: 0,
        age35to44: 0, age45to54: 0, age55plus: 0
      },
      // Country-specific demographics (for drill-down)
      countryDemographics: (analytics.countries || []).map(country => ({
        country: country.country,
        region: country.region,
        genderBreakdown: country.genderBreakdown || { male: 0, female: 0, other: 0 },
        ageBreakdown: country.ageBreakdown || {
          under18: 0, age18to24: 0, age25to34: 0,
          age35to44: 0, age45to54: 0, age55plus: 0
        }
      }))
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching poll analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
} 