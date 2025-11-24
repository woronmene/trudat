import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { canAccessAdvancedAnalytics } from '@/lib/analytics-access';

export async function GET(
  request: NextRequest,
  context: any
) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const { pollNumber } = context.params;
    
    const date = searchParams.get('date');
    const filters = searchParams.get('filters');
    
    if (!date) {
      return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
    }

    const targetDate = new Date(date);
    const appliedFilters = filters ? JSON.parse(filters) : [];

    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { pollNumber: pollNumber },
      include: {
        options: true,
        user: {
          select: {
            id: true,
            userLevel: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Access control check
    const isLoggedIn = !!session?.user;
    const isPollCreator = session?.user?.id === poll.user.id;
    const isAdmin = session?.user?.role === 'admin';
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = session?.user?.userLevel?.toLowerCase() || 'bronze';

    // Check if user can access analytics using the proper function
    const hasAnalyticsAccess = canAccessAdvancedAnalytics(userLevel, isPollCreator, isAnonymousPoll);

    if (!hasAnalyticsAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get all votes up to the target date
    const votes = await prisma.vote.findMany({
      where: {
        pollId: poll.id,
        createdAt: {
          lte: targetDate
        }
      },
      include: {
        user: {
          select: {
            id: true,
            gender: true,
            ageGroup: true,
            country: true
          }
        },
        option: true
      }
    });

    // Apply filters to votes
    let filteredVotes = votes;
    for (const filter of appliedFilters) {
      switch (filter.category) {
        case 'options':
          filteredVotes = filteredVotes.filter(vote => vote.option.text === filter.value);
          break;
        case 'gender':
          filteredVotes = filteredVotes.filter(vote => vote.user?.gender === filter.value);
          break;
        case 'location':
          filteredVotes = filteredVotes.filter(vote => vote.user?.country === filter.value);
          break;
        case 'ageGroup':
          filteredVotes = filteredVotes.filter(vote => vote.user?.ageGroup === filter.value);
          break;
      }
    }

    // Get unique users from filtered votes
    const uniqueUserIds = [...new Set(filteredVotes.map(vote => vote.userId))];
    const uniqueUsers = filteredVotes.filter(vote => uniqueUserIds.includes(vote.userId));

    // Calculate data for current level
    const availableFilters = ['options', 'gender', 'location', 'ageGroup'].filter(
      cat => !appliedFilters.some(f => f.category === cat)
    );

    let currentData: Record<string, number> = {};
    let statement = '';

    if (availableFilters.length > 0) {
      const category = availableFilters[0];
      
      switch (category) {
        case 'options':
          // Count unique users per option
          const optionCounts: Record<string, Set<string>> = {};
          poll.options.forEach(option => {
            optionCounts[option.text] = new Set();
          });
          
          filteredVotes.forEach(vote => {
            optionCounts[vote.option.text].add(vote.userId);
          });
          
          currentData = Object.fromEntries(
            Object.entries(optionCounts).map(([option, userIds]) => [option, userIds.size])
          );
          
                     const totalUsers = uniqueUsers.length;
           const topOption = Object.entries(currentData).sort((a, b) => b[1] - a[1])[0];
           statement = `Out of ${totalUsers} unique users, ${topOption[1]} users (${Math.round(topOption[1] / totalUsers * 100)}%) selected "${topOption[0]}".`;
           break;

         case 'gender':
           const genderCounts: Record<string, Set<string>> = {};
           filteredVotes.forEach(vote => {
             const gender = vote.user?.gender || 'Unknown';
             if (!genderCounts[gender]) genderCounts[gender] = new Set();
             genderCounts[gender].add(vote.userId);
           });
           
           currentData = Object.fromEntries(
             Object.entries(genderCounts).map(([gender, userIds]) => [gender, userIds.size])
           );
           
           const totalUsersGender = uniqueUsers.length;
          const topGender = Object.entries(currentData).sort((a, b) => b[1] - a[1])[0];
          statement = `Among ${totalUsersGender} unique users, ${topGender[1]} users (${Math.round(topGender[1] / totalUsersGender * 100)}%) are ${topGender[0]}.`;
          break;

        case 'location':
          const locationCounts: Record<string, Set<string>> = {};
          filteredVotes.forEach(vote => {
            const location = vote.user?.country || 'Unknown';
            if (!locationCounts[location]) locationCounts[location] = new Set();
            locationCounts[location].add(vote.userId);
          });
          
          currentData = Object.fromEntries(
            Object.entries(locationCounts).map(([location, userIds]) => [location, userIds.size])
          );
          
          const totalUsersLocation = uniqueUsers.length;
          const topLocation = Object.entries(currentData).sort((a, b) => b[1] - a[1])[0];
          statement = `Among ${totalUsersLocation} unique users, ${topLocation[1]} users (${Math.round(topLocation[1] / totalUsersLocation * 100)}%) are from ${topLocation[0]}.`;
          break;

        case 'ageGroup':
          const ageCounts: Record<string, Set<string>> = {};
          filteredVotes.forEach(vote => {
            const ageGroup = vote.user?.ageGroup || 'Unknown';
            if (!ageCounts[ageGroup]) ageCounts[ageGroup] = new Set();
            ageCounts[ageGroup].add(vote.userId);
          });
          
          currentData = Object.fromEntries(
            Object.entries(ageCounts).map(([ageGroup, userIds]) => [ageGroup, userIds.size])
          );
          
          const totalUsersAgeGroup = uniqueUsers.length;
          const topAgeGroup = Object.entries(currentData).sort((a, b) => b[1] - a[1])[0];
          statement = `Among ${totalUsersAgeGroup} unique users, ${topAgeGroup[1]} users (${Math.round(topAgeGroup[1] / totalUsersAgeGroup * 100)}%) are in the ${topAgeGroup[0]} age group.`;
          break;
      }
    }

    // Calculate all category data for mathematical validation
    const allData = {
      options: {} as Record<string, number>,
      gender: {} as Record<string, number>,
      location: {} as Record<string, number>,
      ageGroup: {} as Record<string, number>
    };

    // Options data
    const optionCounts: Record<string, Set<string>> = {};
    poll.options.forEach(option => {
      optionCounts[option.text] = new Set();
    });
    filteredVotes.forEach(vote => {
      optionCounts[vote.option.text].add(vote.userId);
    });
    allData.options = Object.fromEntries(
      Object.entries(optionCounts).map(([option, userIds]) => [option, userIds.size])
    );

    // Gender data
    const genderCounts: Record<string, Set<string>> = {};
    filteredVotes.forEach(vote => {
      const gender = vote.user?.gender || 'Unknown';
      if (!genderCounts[gender]) genderCounts[gender] = new Set();
      genderCounts[gender].add(vote.userId);
    });
    allData.gender = Object.fromEntries(
      Object.entries(genderCounts).map(([gender, userIds]) => [gender, userIds.size])
    );

    // Location data
    const locationCounts: Record<string, Set<string>> = {};
    filteredVotes.forEach(vote => {
      const location = vote.user?.country || 'Unknown';
      if (!locationCounts[location]) locationCounts[location] = new Set();
      locationCounts[location].add(vote.userId);
    });
    allData.location = Object.fromEntries(
      Object.entries(locationCounts).map(([location, userIds]) => [location, userIds.size])
    );

    // Age group data
    const ageCounts: Record<string, Set<string>> = {};
    filteredVotes.forEach(vote => {
      const ageGroup = vote.user?.ageGroup || 'Unknown';
      if (!ageCounts[ageGroup]) ageCounts[ageGroup] = new Set();
      ageCounts[ageGroup].add(vote.userId);
    });
    allData.ageGroup = Object.fromEntries(
      Object.entries(ageCounts).map(([ageGroup, userIds]) => [ageGroup, userIds.size])
    );

    return NextResponse.json({
      pollId: poll.id,
      pollNumber: poll.pollNumber,
      title: poll.title,
      targetDate: targetDate.toISOString(),
      totalUniqueVotes: uniqueUsers.length,
      appliedFilters,
      availableFilters,
      statement,
      currentData,
      allData
    });

  } catch (error) {
    console.error('Error in overview drilldown API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 