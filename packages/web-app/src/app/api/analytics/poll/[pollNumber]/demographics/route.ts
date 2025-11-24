import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DemographicQueryService } from '@/lib/services/DemographicQueryService';
import { getAnalyticsAccess, canAccessAdvancedAnalytics, getAnalyticsAccessMessage } from '@/lib/analytics-access';
import prisma from '@/lib/prisma';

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
        status: true,
        isAnonymous: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if user is poll creator or has appropriate access level
    const isPollCreator = session.user.id === poll.userId;
    const userLevel = session.user.userLevel?.toLowerCase();
    const isAdmin = session.user.role === 'admin';
    
    const isAnonymousPoll = poll.isAnonymous || false;
    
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

    // Get demographics using the database-agnostic service
    const demographicService = DemographicQueryService.getInstance();
    const demographics = await demographicService.getPollDemographics(pollNumber);

    console.log(`✅ Demographics response for poll ${pollNumber}:`, {
      totalVotes: demographics.totalVotes,
      genderBreakdown: demographics.genderBreakdown,
      ageBreakdown: demographics.ageBreakdown,
      locationCount: Object.keys(demographics.locationBreakdown).length,
      ethnicityCount: Object.keys(demographics.ethnicityBreakdown).length
    });

    // Prepare response data
    const responseData = {
      pollNumber,
      summary: {
        totalVotes: demographics.totalVotes,
        uniqueVoters: demographics.totalVotes,
        sentimentChanges: 0, // Would need to calculate from vote history
        volatility: 0, // Would need to calculate from vote history
        lastUpdated: new Date().toISOString()
      },
      // Country breakdown for pie chart
      countries: Object.entries(demographics.locationBreakdown).map(([country, count]) => ({
        country,
        region: 'Unknown', // Would need to get from location data
        totalVotes: count,
        uniqueVoters: count,
        percentage: demographics.totalVotes > 0 ? 
          (((count) / demographics.totalVotes) * 100).toFixed(1) : '0.0'
      })),
      // Gender breakdown for grid
      genderBreakdown: demographics.genderBreakdown,
      // Age breakdown for grid
      ageBreakdown: demographics.ageBreakdown,
      // Country-specific demographics (for drill-down)
      countryDemographics: Object.entries(demographics.locationBreakdown).map(([country, count]) => ({
        country,
        region: 'Unknown', // Would need to get from location data
        genderBreakdown: demographics.genderBreakdown, // Simplified - would need country-specific breakdown
        ageBreakdown: demographics.ageBreakdown // Simplified - would need country-specific breakdown
      }))
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching poll demographics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch demographics' },
      { status: 500 }
    );
  }
} 