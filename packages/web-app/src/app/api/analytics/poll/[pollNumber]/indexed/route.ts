import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { MongoClient } from 'mongodb';
import { getAnalyticsAccess, canAccessAdvancedAnalytics, canAccessThirdPartyAnalytics, getAnalyticsAccessMessage } from '@/lib/analytics-access';
import prisma from '@/lib/prisma';

import { getMongoDBUrl } from '@/lib/database-config';

const MONGODB_URL = getMongoDBUrl();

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

    // Connect to MongoDB for indexed data
    const mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    // Get indexed demographic data
    const indexedVotes = await tpvVoteIndexDemo.find({
      pollNumber,
      isLatestVote: true
    }).toArray();
    // Calculate demographics from indexed data
    const genderBreakdown = { male: 0, female: 0, other: 0 };
    const ageBreakdown = {
      under18: 0, age18to24: 0, age25to34: 0,
      age35to44: 0, age45to54: 0, age55to64: 0, age65Plus: 0
    };

    const countries = new Map();
    const countryDemographics = new Map();

    indexedVotes.forEach(vote => {
      // Gender breakdown
      const gender = vote.demographics?.gender;
      if (gender && typeof gender === 'string' && gender in genderBreakdown) {
        genderBreakdown[gender as keyof typeof genderBreakdown]++;
      }

      // Age breakdown
      const age = vote.demographics?.age;
      if (age) {
        if (age < 18) ageBreakdown.under18++;
        else if (age >= 18 && age <= 24) ageBreakdown.age18to24++;
        else if (age >= 25 && age <= 34) ageBreakdown.age25to34++;
        else if (age >= 35 && age <= 44) ageBreakdown.age35to44++;
        else if (age >= 45 && age <= 54) ageBreakdown.age45to54++;
        else if (age >= 55 && age <= 64) ageBreakdown.age55to64++;
        else if (age >= 65) ageBreakdown.age65Plus++;
      }

      // Country breakdown
      const country = vote.location?.country || 'Others';
      if (!countries.has(country)) {
        countries.set(country, {
          country,
          region: vote.location?.continent || 'Others',
          totalVotes: 0,
          uniqueVoters: 0,
          genderBreakdown: { male: 0, female: 0, other: 0 },
          ageBreakdown: {
            under18: 0, age18to24: 0, age25to34: 0,
            age35to44: 0, age45to54: 0, age55to64: 0, age65Plus: 0
          }
        });
      }

      const countryData = countries.get(country);
      countryData.totalVotes++;
      countryData.uniqueVoters++;

      // Country-specific demographics
      if (gender && typeof gender === 'string' && gender in countryData.genderBreakdown) {
        countryData.genderBreakdown[gender as keyof typeof countryData.genderBreakdown]++;
      }

      if (age) {
        if (age < 18) countryData.ageBreakdown.under18++;
        else if (age >= 18 && age <= 24) countryData.ageBreakdown.age18to24++;
        else if (age >= 25 && age <= 34) countryData.ageBreakdown.age25to34++;
        else if (age >= 35 && age <= 44) countryData.ageBreakdown.age35to44++;
        else if (age >= 45 && age <= 54) countryData.ageBreakdown.age45to54++;
        else if (age >= 55 && age <= 64) countryData.ageBreakdown.age55to64++;
        else if (age >= 65) countryData.ageBreakdown.age65Plus++;
      }
    });

    await mongoClient.close();

    // Prepare response data
    const responseData = {
      pollNumber,
      summary: {
        totalVotes: indexedVotes.length,
        uniqueVoters: indexedVotes.length,
        sentimentChanges: 0, // Would need to calculate from vote history
        volatility: 0, // Would need to calculate from vote history
        lastUpdated: new Date().toISOString()
      },
      // Country breakdown for pie chart
      countries: Array.from(countries.values()).map(country => ({
        country: country.country,
        region: country.region,
        totalVotes: country.totalVotes,
        uniqueVoters: country.uniqueVoters,
        percentage: indexedVotes.length > 0 ? 
          (((country.totalVotes) / indexedVotes.length) * 100).toFixed(1) : '0.0'
      })),
      // Gender breakdown for grid
      genderBreakdown,
      // Age breakdown for grid
      ageBreakdown,
      // Country-specific demographics (for drill-down)
      countryDemographics: Array.from(countries.values()).map(country => ({
        country: country.country,
        region: country.region,
        genderBreakdown: country.genderBreakdown,
        ageBreakdown: country.ageBreakdown
      }))
    };

    console.log(`✅ Indexed analytics response:`, {
      totalVotes: responseData.summary.totalVotes,
      genderBreakdown: responseData.genderBreakdown,
      ageBreakdown: responseData.ageBreakdown,
      countries: responseData.countries.length
    });

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching indexed poll analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
} 