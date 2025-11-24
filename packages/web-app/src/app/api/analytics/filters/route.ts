import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createPrivacySafeAnalytics } from '@/lib/privacy-safe-analytics';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if user has access to this poll's analytics
    const isCreator = poll.userId === session.user.id;
    const isAdmin = session.user.role === 'admin';
    const userLevel = session.user.userLevel;
    
    // Get poll details to check if it's anonymous
    const pollDetails = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { isAnonymous: true }
    });
    
    const isAnonymousPoll = pollDetails?.isAnonymous || false;
    
    // Access control:
    // 1. Poll creators can access their own polls (any level)
    // 2. Admins can access any poll
    // 3. Platinum users can access their own polls AND anonymous polls (but not other creators' non-anonymous polls)
    // 4. Gold users can only access their own polls (not anonymous polls)
    const canAccess = isCreator || isAdmin || (isAnonymousPoll && userLevel?.toLowerCase() === 'platinum');
    
    if (!canAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get all votes for this poll (with sensitive data for server-side processing only)
    const votes = await prisma.vote.findMany({
      where: { 
        pollNumber: poll.secureHash
      },
      select: {
        id: true,
        optionId: true,
        userId: true,
        createdAt: true,
        pollNumber: true,
        latitude: true,
        longitude: true
      }
    });

    // Filter out votes with null or empty optionId in application code
    const validVotes = votes.filter(vote => vote.optionId && vote.optionId.trim() !== '');

    // Fetch option data separately to avoid ObjectId conversion issues
    const optionIds = [...new Set(validVotes.map(vote => vote.optionId))];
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
    const userIds = [...new Set(validVotes.map(vote => vote.userId))];
    const users = await prisma.user.findMany({
      where: {
        id: { in: userIds }
      },
      select: {
        id: true,
        gender: true,
        dateOfBirth: true,
        userLevel: true
      }
    });

    // Create maps for quick lookup
    const optionMap = new Map(options.map(option => [option.id, option]));
    const userMap = new Map(users.map(user => [user.id, user]));

    // Combine votes with their options and user data
    const votesWithOptions = validVotes.map(vote => ({
      ...vote,
      option: optionMap.get(vote.optionId) || null,
      user: userMap.get(vote.userId) || null
    })).filter(vote => vote.option !== null); // Filter out votes with missing options

    // Create privacy-safe analytics (NO sensitive data exposed)
    const privacySafeAnalytics = createPrivacySafeAnalytics(votesWithOptions);

    // Format the response for filters (only aggregated data)
    const response = {
      genders: Object.entries(privacySafeAnalytics.demographics.gender).map(([value, count]) => ({
        id: value,
        label: value.charAt(0).toUpperCase() + value.slice(1),
        value,
        count
      })),
      ageRanges: Object.entries(privacySafeAnalytics.demographics.ageRanges).map(([value, count]) => ({
        id: value,
        label: value,
        value,
        count
      })),
      locations: Object.entries(privacySafeAnalytics.geographicDistribution.countries).map(([value, count]) => ({
        id: value,
        label: value,
        value,
        count
      })),
      options: privacySafeAnalytics.options.map(option => ({
        id: option.optionId,
        label: option.optionText,
        value: option.optionId,
        count: option.voteCount
      }))
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching filter options:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 