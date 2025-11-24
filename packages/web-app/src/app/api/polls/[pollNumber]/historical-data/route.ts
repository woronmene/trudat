import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const pollNumber = await Promise.resolve(await params.pollNumber);
  const searchParams = new URL(request.url).searchParams;
  const date = searchParams.get('date');

  if (!date) {
    return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
  }

  // Fix date parsing to handle malformed date strings
  let targetDate: Date;
  try {
    // Clean up the date string by removing invalid parts and ensuring proper format
    let cleanDate = date;
    
    // Remove milliseconds and timezone issues
    if (cleanDate.includes('.')) {
      cleanDate = cleanDate.split('.')[0] + 'Z';
    }
    
    // Ensure it ends with Z for UTC
    if (!cleanDate.endsWith('Z')) {
      cleanDate += 'Z';
    }
    
    targetDate = new Date(cleanDate);
    
    // Validate the date
    if (isNaN(targetDate.getTime())) {
      targetDate = new Date();
    } else {
    }
  } catch (error) {
    targetDate = new Date();
  }

  const poll = await prisma.poll.findUnique({
    where: { secureHash: pollNumber },
    select: { id: true }
  });

  if (!poll) {
    return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
  }

  // Get votes up to the target date
  const votes = await prisma.vote.findMany({
    where: {
      pollId: poll.id,
      createdAt: {
        lte: targetDate
      }
    },
    select: {
      optionId: true
    }
  });

  // Count votes per option
  const voteCounts = votes.reduce((acc, vote) => {
    acc[vote.optionId] = (acc[vote.optionId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Get all options for the poll with their text
  const options = await prisma.option.findMany({
    where: { pollId: poll.id },
    select: { 
      id: true,
      text: true 
    }
  });

  // Format response
  const response = {
    options: options.map(option => ({
      id: option.id,
      text: option.text,
      votes: voteCounts[option.id] || 0
    }))
  };

  return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching historical data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 