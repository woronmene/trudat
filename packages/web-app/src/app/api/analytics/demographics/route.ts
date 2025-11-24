import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const MONGODB_ATLAS_URL = process.env.MONGODB_ATLAS_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

export async function GET(request: NextRequest) {
  let mongoClient: MongoClient | null = null;

  try {
    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    const keyDate = searchParams.get('keyDate'); // Format: YYYY-MM-DD
    const optionId = searchParams.get('optionId'); // Optional: specific option

    if (!pollNumber || !keyDate) {
      return NextResponse.json({ 
        success: false, 
        error: 'Poll number and keyDate are required' 
      }, { status: 400 });
    }
    mongoClient = new MongoClient(MONGODB_ATLAS_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');

    // Parse the keyDate to create date range
    const targetDate = new Date(keyDate);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);
    // Build the base query
    const baseQuery: any = {
      pollNumber: pollNumber,
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    };

    // Add option filter if specified
    if (optionId) {
      baseQuery.optionId = optionId;
    }

    // Fetch from TPVVoteIndexDemographic for enhanced demographic data
    const tpvCollection = db.collection('TPVVoteIndexDemographic');
    
    const pipeline = [
      { $match: baseQuery },
      {
        $lookup: {
          from: 'User',
          localField: 'userId',
          foreignField: 'id',
          as: 'userData'
        }
      },
      { $unwind: { path: '$userData', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: {
            optionId: '$optionId',
            gender: '$userData.gender',
            ageGroup: '$userData.ageGroup',
            ethnicity: '$userData.ethnicity'
          },
          count: { $sum: 1 },
          userIds: { $addToSet: '$userId' }
        }
      },
      {
        $group: {
          _id: '$_id.optionId',
          totalVotes: { $sum: '$count' },
          uniqueVoters: { $sum: { $size: '$userIds' } },
          genderBreakdown: {
            $push: {
              gender: '$_id.gender',
              count: '$count',
              uniqueVoters: { $size: '$userIds' }
            }
          },
          ageBreakdown: {
            $push: {
              ageGroup: '$_id.ageGroup',
              count: '$count',
              uniqueVoters: { $size: '$userIds' }
            }
          },
          ethnicityBreakdown: {
            $push: {
              ethnicity: '$_id.ethnicity',
              count: '$count',
              uniqueVoters: { $size: '$userIds' }
            }
          }
        }
      },
      {
        $project: {
          optionId: '$_id',
          totalVotes: 1,
          uniqueVoters: 1,
          genderBreakdown: {
            $reduce: {
              input: '$genderBreakdown',
              initialValue: { Male: 0, Female: 0, Other: 0 },
              in: {
                $mergeObjects: [
                  '$$value',
                  {
                    $cond: {
                      if: { $eq: ['$$this.gender', 'Male'] },
                      then: { Male: '$$this.uniqueVoters' },
                      else: {
                        $cond: {
                          if: { $eq: ['$$this.gender', 'Female'] },
                          then: { Female: '$$this.uniqueVoters' },
                          else: { Other: '$$this.uniqueVoters' }
                        }
                      }
                    }
                  }
                ]
              }
            }
          },
          ageBreakdown: {
            $reduce: {
              input: '$ageBreakdown',
              initialValue: {},
              in: {
                $mergeObjects: [
                  '$$value',
                  { $arrayToObject: [[{ k: '$$this.ageGroup', v: '$$this.uniqueVoters' }]] }
                ]
              }
            }
          },
          ethnicityBreakdown: {
            $reduce: {
              input: '$ethnicityBreakdown',
              initialValue: {},
              in: {
                $mergeObjects: [
                  '$$value',
                  { $arrayToObject: [[{ k: '$$this.ethnicity', v: '$$this.uniqueVoters' }]] }
                ]
              }
            }
          }
        }
      }
    ];

    const results = await tpvCollection.aggregate(pipeline).toArray();
    // Get poll options to map optionId to optionText
    const poll = await db.collection('Poll').findOne({ pollNumber: pollNumber });
    const optionMap = {};
    if (poll && poll.options) {
      poll.options.forEach(option => {
        optionMap[option.id] = option.text;
      });
    }

    // Transform the results into a more usable format
    const transformedResults = results.map(result => ({
      optionId: result.optionId,
      optionText: optionMap[result.optionId] || result.optionId,
      totalVotes: result.totalVotes,
      uniqueVoters: result.uniqueVoters,
      demographics: {
        gender: result.genderBreakdown,
        age: result.ageBreakdown,
        ethnicity: result.ethnicityBreakdown
      }
    }));

    return NextResponse.json({
      success: true,
      data: transformedResults,
      metadata: {
        pollNumber,
        keyDate,
        totalOptions: transformedResults.length,
        dateRange: {
          start: startOfDay.toISOString(),
          end: endOfDay.toISOString()
        }
      }
    });

  } catch (error) {
    console.error('❌ Demographics API Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch demographic data',
      data: []
    }, { status: 500 });

  } finally {
    if (mongoClient) {
      await mongoClient.close();
    }
  }
}
