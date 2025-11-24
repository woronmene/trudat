import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const MONGODB_URL = process.env.DATABASE_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const optionText = searchParams.get('optionText');
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter'); // Male, Female, Other, or null for all

    if (!optionText) {
      return NextResponse.json({ error: 'Option text is required' }, { status: 400 });
    }

    const resolvedParams = await params;
    // Connect to MongoDB
    const mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    // Build the query for the indexed collection
    const query: any = {
      pollNumber: resolvedParams.pollNumber,
      'option.text': optionText,
      isLatestVote: true // Only get the latest vote per user
    };

    // Add date filter if provided
    if (date) {
      const queryDate = new Date(date);
      const startOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate());
      const endOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate() + 1);
      
      query.createdAt = {
        $gte: startOfDay,
        $lt: endOfDay
      };
    }

    // Add gender filter if specified
    if (genderFilter && genderFilter !== 'Total') {
      query['demographics.gender'] = genderFilter.toLowerCase();
    }
    // Use the indexed collection for fast querying
    const votesWithAge = await tpvVoteIndexDemo.find(query).toArray();
    // Group by age ranges
    const ageGroups = {
      '18-24': 0,
      '25-34': 0,
      '35-44': 0,
      '45-54': 0,
      '55-64': 0,
      '65+': 0
    };

    votesWithAge.forEach(vote => {
      const age = vote.demographics?.age;
      if (age) {
        if (age >= 18 && age <= 24) ageGroups['18-24']++;
        else if (age >= 25 && age <= 34) ageGroups['25-34']++;
        else if (age >= 35 && age <= 44) ageGroups['35-44']++;
        else if (age >= 45 && age <= 54) ageGroups['45-54']++;
        else if (age >= 55 && age <= 64) ageGroups['55-64']++;
        else if (age >= 65) ageGroups['65+']++;
      }
    });

    // Convert to array format and filter out zero counts
    const breakdown = Object.entries(ageGroups)
      .filter(([_, count]) => count > 0)
      .map(([label, count]) => ({
        count,
        label
      }));
    await mongoClient.close();

    return NextResponse.json({
      data: breakdown,
      total: votesWithAge.length
    });

  } catch (error) {
    console.error('❌ Error in indexed age breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch age breakdown data' },
      { status: 500 }
    );
  }
} 