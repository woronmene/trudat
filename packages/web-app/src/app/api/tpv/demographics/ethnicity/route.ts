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
    const ethnicity = searchParams.get('ethnicity');
    const pollNumber = searchParams.get('pollNumber');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Connect to MongoDB
    const mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    let query: any = {};
    
    // Add ethnicity filter if specified
    if (ethnicity && ethnicity !== 'all') {
      query['demographics.ethnicity'] = ethnicity.toLowerCase();
    }
    
    // Add poll filter if specified
    if (pollNumber) {
      query.pollNumber = pollNumber;
    }

    // Get ethnicity breakdown
    const ethnicityBreakdown = await tpvVoteIndexDemo.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$demographics.ethnicity",
          totalVotes: { $sum: 1 },
          uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } },
          sentimentChanges: { $sum: { $cond: ['$isSentimentChange', 1, 0] } },
          polls: { $addToSet: '$pollNumber' }
        }
      },
      { $sort: { totalVotes: -1 } },
      { $limit: limit }
    ]).toArray();

    // Get detailed votes for the specified ethnicity
    let detailedVotes = [];
    if (ethnicity && ethnicity !== 'all') {
      detailedVotes = await tpvVoteIndexDemo.find({
        'demographics.ethnicity': ethnicity.toLowerCase(),
        ...(pollNumber && { pollNumber })
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    }

    // Get gender breakdown within ethnicity
    let genderBreakdown = [];
    if (ethnicity && ethnicity !== 'all') {
      genderBreakdown = await tpvVoteIndexDemo.aggregate([
        { 
          $match: { 
            'demographics.ethnicity': ethnicity.toLowerCase(),
            ...(pollNumber && { pollNumber })
          } 
        },
        {
          $group: {
            _id: "$demographics.gender",
            count: { $sum: 1 },
            uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
    }

    // Get age breakdown within ethnicity
    let ageBreakdown = [];
    if (ethnicity && ethnicity !== 'all') {
      ageBreakdown = await tpvVoteIndexDemo.aggregate([
        { 
          $match: { 
            'demographics.ethnicity': ethnicity.toLowerCase(),
            ...(pollNumber && { pollNumber })
          } 
        },
        {
          $group: {
            _id: "$demographics.ageGroup",
            count: { $sum: 1 },
            uniqueVoters: { $sum: { $cond: ['$isLatestVote', 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
    }

    await mongoClient.close();

    const response = {
      ethnicity: ethnicity || 'all',
      pollNumber: pollNumber || 'all',
      totalEthnicities: ethnicityBreakdown.length,
      breakdown: ethnicityBreakdown.map(item => ({
        ethnicity: item._id,
        totalVotes: item.totalVotes,
        uniqueVoters: item.uniqueVoters,
        sentimentChanges: item.sentimentChanges,
        volatility: item.uniqueVoters > 0 ? Math.round((item.sentimentChanges / item.uniqueVoters) * 10000) / 100 : 0,
        totalPolls: item.polls.length
      })),
      ...(ethnicity && ethnicity !== 'all' && {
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
        genderBreakdown: genderBreakdown.map(item => ({
          gender: item._id,
          count: item.count,
          uniqueVoters: item.uniqueVoters
        })),
        ageBreakdown: ageBreakdown.map(item => ({
          ageGroup: item._id,
          count: item.count,
          uniqueVoters: item.uniqueVoters
        }))
      }),
      timestamp: new Date()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching ethnicity data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ethnicity data' },
      { status: 500 }
    );
  }
} 