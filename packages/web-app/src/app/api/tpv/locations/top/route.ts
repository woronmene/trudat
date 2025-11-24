import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { 
  getTPVLocationData, 
  generateTPVLocationCacheKey, 
  type TPVLocationCacheKey,
  type TPVLocationCacheResult 
} from '@/lib/tpv-location-cache';

// Use the MongoDB Atlas connection string
const MONGODB_ATLAS_URL = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    const limit = parseInt(searchParams.get('limit') || '20');
    const minVotes = parseInt(searchParams.get('minVotes') || '1');

    // Create cache key
    const cacheKey: TPVLocationCacheKey = {
      pollNumber: pollNumber || undefined,
      limit,
      minVotes,
      type: 'poll'
    };

    // Define database fetch function
    const fetchFromDatabase = async (): Promise<TPVLocationCacheResult> => {
      let mongoClient: MongoClient | null = null;
      
      try {
    // Connect to MongoDB Atlas
    mongoClient = new MongoClient(MONGODB_ATLAS_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    
    let query: any = {};
    let collection;
    
    if (pollNumber && pollNumber !== 'all') {
          // Get locations for specific poll from TPV demographic vote index (better data quality)
          collection = db.collection('TPVVoteIndexDemographic');
      query = { pollNumber: pollNumber };
      
      const pipeline = [
        { $match: query },
        {
          $group: {
            _id: '$location.country',
            count: { $sum: 1 },
            continent: { $first: '$location.continent' }
          }
        },
            { $match: { 
              _id: { 
                $ne: null, 
                $ne: 'null',
                $ne: 'undefined',
                $exists: true,
                $not: { $regex: /^(null|undefined)$/i }
              }, 
              count: { $gte: minVotes } 
            } },
        { $sort: { count: -1 } },
        { $limit: limit },
        {
          $project: {
            country: '$_id',
            count: 1,
            continent: 1,
            _id: 0
          }
        }
      ];
      
      const results = await collection.aggregate(pipeline).toArray();
      
          // Post-process to filter out only truly invalid entries (keep "Unknown" and "Others")
          const filteredResults = results.filter(result =>
            result.country &&
            result.country.trim() !== '' &&
            result.country.toLowerCase() !== 'null' &&
            result.country.toLowerCase() !== 'undefined'
          );

          // Admin monitoring: Check if Others exceeds 3% (no vote alteration)
          const totalVotes = filteredResults.reduce((sum, result) => sum + result.count, 0);
          const othersResult = filteredResults.find(result => result.country === 'Others');
          const othersCount = othersResult?.count || 0;
          const othersPercentage = totalVotes > 0 ? (othersCount / totalVotes) * 100 : 0;
          
          if (othersPercentage > 3) {
            console.log('🔍 ADMIN MONITORING: TPVRealtimeIndexer expansion needed - Poll API:', {
              pollNumber: searchParams.get('pollNumber') || 'Unknown',
              othersCount: othersCount,
              othersPercentage: othersPercentage.toFixed(2),
              recommendation: 'Consider adding more country boundaries to TPVRealtimeIndexer',
              action: 'No votes altered - admin flag only'
            });
          }

          return {
        success: true,
            data: filteredResults,
        metadata: {
              pollNumber: pollNumber || 'all',
              totalLocations: filteredResults.length,
              type: 'poll-from-vote-index',
              source: 'TPVVoteIndexDemographic',
              fromCache: false,
              cacheKey: generateTPVLocationCacheKey(cacheKey),
              filteredOut: results.length - filteredResults.length
            }
          };
    } else {
          // Handle 'all' polls case - get global top locations from TPV aggregates
      collection = db.collection('TPVLocationAggregates');
      query = { 
        aggregationType: 'country',
        'aggregates.totalVotes': { $gte: minVotes }
      };
      
      const results = await collection
        .find(query)
        .sort({ 'aggregates.totalVotes': -1 })
        .limit(limit)
        .toArray();
      
      const formattedResults = results.map(result => ({
        country: result.aggregateName,
        count: result.aggregates.totalVotes,
        continent: result.breakdownBy?.continent || 'Unknown'
      }));
      
          return {
        success: true,
        data: formattedResults,
        metadata: {
          pollNumber: 'global',
          totalLocations: formattedResults.length,
              type: 'global-from-aggregates',
              source: 'TPVLocationAggregates',
              fromCache: false,
              cacheKey: generateTPVLocationCacheKey(cacheKey)
            }
          };
        }
        
      } catch (error) {
        console.error('Error fetching poll locations from TPVVoteIndex:', error);
        
        return {
          success: false,
          data: [],
          metadata: {
            pollNumber: pollNumber || 'all',
            totalLocations: 0,
            type: 'error',
            source: 'TPVVoteIndex',
            fromCache: false,
            cacheKey: generateTPVLocationCacheKey(cacheKey),
            error: 'Failed to fetch poll location data'
          }
        };
        
      } finally {
        if (mongoClient) {
          await mongoClient.close();
        }
      }
    };

    // Get data from cache or database
    const result = await getTPVLocationData(cacheKey, fetchFromDatabase);
    
    // Return appropriate HTTP status
    const status = result.success ? 200 : 500;
    
    return NextResponse.json(result, { status });
    
  } catch (error) {
    console.error('Error in TPV locations top endpoint:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      data: [],
      metadata: {
        pollNumber: 'unknown',
        totalLocations: 0,
        type: 'error',
        source: 'endpoint',
        fromCache: false,
        cacheKey: 'error'
      }
    }, { status: 500 });
  }
} 