import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const resolvedParams = await params;
    const { pollNumber } = resolvedParams;
    
    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

         // Connect to MongoDB
     const MONGODB_ATLAS_URL = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";
     const client = new MongoClient(MONGODB_ATLAS_URL);
     await client.connect();
     const db = client.db('trudat');
     // Get data from TPVVoteIndexDemographic collection for this poll
     const tpvVoteIndex = db.collection('TPVVoteIndexDemographic');
     
     // First, let's check if there are any records for this poll
     const totalRecords = await tpvVoteIndex.countDocuments({ pollNumber });
     if (totalRecords === 0) {
       await client.close();
       return NextResponse.json({
         success: true,
         pollNumber,
         dailyActivity: [],
         globalSummary: null,
         totalDays: 0,
         debug: { totalRecords, message: 'No TPV records found' }
       });
     }
    
         // Aggregate votes by date to get daily activity
     const dailyActivity = await tpvVoteIndex.aggregate([
       {
         $match: {
           pollNumber: pollNumber
         }
       },
       {
         $group: {
           _id: {
             date: {
               $dateToString: {
                 format: "%Y-%m-%d",
                 date: "$createdAt"
               }
             }
           },
           // Total votes = count of all vote records (including sentiment changes)
           totalVotes: { $sum: 1 },
           // Unique voters = distinct user IDs
           uniqueVoters: { $addToSet: "$userId" },
           // Sentiment changes = count of records where isSentimentChange is true
           sentimentChanges: {
             $sum: {
               $cond: [
                 { $eq: ["$isSentimentChange", true] },
                 1,
                 0
               ]
             }
           }
         }
       },
       {
         $project: {
           date: "$_id.date",
           // Total votes already includes sentiment changes (it's the count of all records)
           totalVotes: 1,
           uniqueVoters: { $size: "$uniqueVoters" },
           sentimentChanges: 1,
           // Volatility = (sentiment changes / unique voters) * 100
           volatility: {
             $cond: [
               { $gt: [{ $size: "$uniqueVoters" }, 0] },
               {
                 $multiply: [
                   {
                     $divide: [
                       "$sentimentChanges",
                       { $size: "$uniqueVoters" }
                     ]
                   },
                   100
                 ]
               },
               0
             ]
           }
         }
       },
       {
         $sort: { date: 1 }
       }
     ]).toArray();

    // Also get the poll location summary for additional context
    const tpvPollLocationSummary = db.collection('TPVPollLocationSummary');
    const pollSummary = await tpvPollLocationSummary.findOne({ pollNumber });

    await client.close();
    return NextResponse.json({
      success: true,
      pollNumber,
      dailyActivity,
      globalSummary: pollSummary?.locationBreakdown?.global || null,
      totalDays: dailyActivity.length
    });

  } catch (error) {
    console.error('❌ TPV Global Activity API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch global activity data' },
      { status: 500 }
    );
  }
} 