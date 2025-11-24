import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const MONGODB_URL = process.env.DATABASE_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const gender = searchParams.get('gender');
    const pollNumber = searchParams.get('pollNumber');
    const ethnicity = searchParams.get('ethnicity');
    const ageGroup = searchParams.get('ageGroup');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Connect to MongoDB
    const mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    let query: any = {};
    
    // Add gender filter if specified
    if (gender && gender !== 'all') {
      query['demographics.gender'] = gender.toLowerCase();
    }
    
    // Add poll filter if specified
    if (pollNumber) {
      query.pollNumber = pollNumber;
    }
    
    // Add ethnicity filter if specified
    if (ethnicity && ethnicity !== 'all') {
      query['demographics.ethnicity'] = ethnicity.toLowerCase();
    }
    
    // Add age group filter if specified
    if (ageGroup && ageGroup !== 'all') {
      query['demographics.ageGroup'] = ageGroup.toLowerCase();
    }

    // Get gender breakdown with enhanced filtering
    const genderBreakdown = await tpvVoteIndexDemo.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$demographics.gender",
          totalVotes: { $sum: 1 },
          uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } },
          sentimentChanges: { $sum: { $cond: ['$isSentimentChange', 1, 0] } },
          polls: { $addToSet: '$pollNumber' },
          ethnicities: { $addToSet: '$demographics.ethnicity' },
          ageGroups: { $addToSet: '$demographics.ageGroup' }
        }
      },
      { $sort: { totalVotes: -1 } },
      { $limit: limit }
    ]).toArray();

    // Get detailed votes for the specified gender
    let detailedVotes = [];
    if (gender && gender !== 'all') {
      detailedVotes = await tpvVoteIndexDemo.find({
        'demographics.gender': gender.toLowerCase(),
        ...(pollNumber && { pollNumber }),
        ...(ethnicity && ethnicity !== 'all' && { 'demographics.ethnicity': ethnicity.toLowerCase() }),
        ...(ageGroup && ageGroup !== 'all' && { 'demographics.ageGroup': ageGroup.toLowerCase() })
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    }

    // Get ethnicity breakdown within gender
    let ethnicityBreakdown = [];
    if (gender && gender !== 'all') {
      ethnicityBreakdown = await tpvVoteIndexDemo.aggregate([
        { 
          $match: { 
            'demographics.gender': gender.toLowerCase(),
            ...(pollNumber && { pollNumber }),
            ...(ageGroup && ageGroup !== 'all' && { 'demographics.ageGroup': ageGroup.toLowerCase() })
          } 
        },
        {
          $group: {
            _id: "$demographics.ethnicity",
            count: { $sum: 1 },
            uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } },
            sentimentChanges: { $sum: { $cond: ['$isSentimentChange', 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
    }

    // Get age breakdown within gender
    let ageBreakdown = [];
    if (gender && gender !== 'all') {
      ageBreakdown = await tpvVoteIndexDemo.aggregate([
        { 
          $match: { 
            'demographics.gender': gender.toLowerCase(),
            ...(pollNumber && { pollNumber }),
            ...(ethnicity && ethnicity !== 'all' && { 'demographics.ethnicity': ethnicity.toLowerCase() })
          } 
        },
        {
          $group: {
            _id: "$demographics.ageGroup",
            count: { $sum: 1 },
            uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } },
            sentimentChanges: { $sum: { $cond: ['$isSentimentChange', 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
    }

    // Get location breakdown within gender
    let locationBreakdown = [];
    if (gender && gender !== 'all') {
      locationBreakdown = await tpvVoteIndexDemo.aggregate([
        { 
          $match: { 
            'demographics.gender': gender.toLowerCase(),
            ...(pollNumber && { pollNumber }),
            ...(ethnicity && ethnicity !== 'all' && { 'demographics.ethnicity': ethnicity.toLowerCase() }),
            ...(ageGroup && ageGroup !== 'all' && { 'demographics.ageGroup': ageGroup.toLowerCase() })
          } 
        },
        {
          $group: {
            _id: "$location.country",
            count: { $sum: 1 },
            uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } },
            sentimentChanges: { $sum: { $cond: ['$isSentimentChange', 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
    }

    await mongoClient.close();

    const response = {
      gender: gender || 'all',
      pollNumber: pollNumber || 'all',
      ethnicity: ethnicity || 'all',
      ageGroup: ageGroup || 'all',
      totalGenders: genderBreakdown.length,
      breakdown: genderBreakdown.map(item => ({
        gender: item._id,
        totalVotes: item.totalVotes,
        uniqueVoters: item.uniqueVoters,
        sentimentChanges: item.sentimentChanges,
        volatility: item.uniqueVoters > 0 ? Math.round((item.sentimentChanges / item.uniqueVoters) * 10000) / 100 : 0,
        totalPolls: item.polls.length,
        totalEthnicities: item.ethnicities.length,
        totalAgeGroups: item.ageGroups.length
      })),
      ...(gender && gender !== 'all' && {
        detailedVotes: detailedVotes.map(vote => ({
          voteId: vote.voteId,
          userId: vote.userId,
          pollNumber: vote.pollNumber,
          optionId: vote.optionId,
          demographics: vote.demographics,
          location: vote.location,
          isLatestVote: vote.isLatestVote,
          isSentimentChange: vote.isSentimentChange,
          createdAt: vote.createdAt
        })),
        ethnicityBreakdown: ethnicityBreakdown.map(item => ({
          ethnicity: item._id,
          count: item.count,
          uniqueVoters: item.uniqueVoters,
          sentimentChanges: item.sentimentChanges,
          volatility: item.uniqueVoters > 0 ? Math.round((item.sentimentChanges / item.uniqueVoters) * 10000) / 100 : 0
        })),
        ageBreakdown: ageBreakdown.map(item => ({
          ageGroup: item._id,
          count: item.count,
          uniqueVoters: item.uniqueVoters,
          sentimentChanges: item.sentimentChanges,
          volatility: item.uniqueVoters > 0 ? Math.round((item.sentimentChanges / item.uniqueVoters) * 10000) / 100 : 0
        })),
        locationBreakdown: locationBreakdown.map(item => ({
          country: item._id,
          count: item.count,
          uniqueVoters: item.uniqueVoters,
          sentimentChanges: item.sentimentChanges,
          volatility: item.uniqueVoters > 0 ? Math.round((item.sentimentChanges / item.uniqueVoters) * 10000) / 100 : 0
        }))
      }),
      timestamp: new Date()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching enhanced gender data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch enhanced gender data' },
      { status: 500 }
    );
  }
} 