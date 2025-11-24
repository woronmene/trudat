import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  const { searchParams } = new URL(request.url);
  const showLocationFilter = searchParams.get('showLocationFilter') !== 'false';
  const session = await getServerSession(authOptions);
  
  try {
    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Find poll with basic data and milestones
    // First, try a simple query to see if the poll exists
    const basicPoll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
      },
      select: {
        id: true,
        title: true,
        status: true,
        markers: true,
        defaultFilter: true
      }
    });
    if (!basicPoll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }
    
    // Now get the full poll data
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
      },
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
        endDate: true,
        youtubeUrl: true,
        imageUrl: true,
        isAnonymous: true,
        qualityScore: true,
        status: true,
        userId: true,
        visibility: true,
        allowComments: true,
        allowMultipleVotes: true,
        locationFilterType: true,
        locationFilterLocations: true,
        voteCount: true, // Use indexed vote count
        commentCount: true, // Use indexed comment count
        markers: true, // Include markers data
        defaultFilter: true, // Include defaultFilter data
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            color: true,
            pollNumber: true,
            voteCount: true // Use indexed vote count per option
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Draft polls are NOT accessible for analytics - only live polls
    if (poll.status === 'draft') {
      return NextResponse.json(
        { error: 'Poll not found or not accessible' },
        { status: 404 }
      );
    }

    // If poll is archived, return 404
    if (poll.status === 'archived') {
      return NextResponse.json(
        { error: 'Poll not found or not active' },
        { status: 404 }
      );
    }

    const isEnded = poll.status === 'ended';
    const totalVotes = poll.voteCount || 0;

    // Transform options to include vote counts from indexed data
    const transformedOptions = poll.options.map(option => ({
      id: option.id,
      text: option.text,
      votes: option.voteCount || 0,
      color: option.color || '#4F46E5'
    }));

          const responseData = {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        createdAt: poll.createdAt,
        endDate: poll.endDate,
        youtubeUrl: poll.youtubeUrl,
        imageUrl: poll.imageUrl,
        isAnonymous: poll.isAnonymous,
        qualityScore: poll.qualityScore,
        status: poll.status,
        visibility: poll.visibility,
        allowComments: isEnded ? false : poll.allowComments,
        allowMultipleVotes: poll.allowMultipleVotes,
        categories: poll.categories.map(pc => ({
          id: pc.category.id,
          name: pc.category.name
        })),
        totalVotes: totalVotes,
        uniqueVoters: totalVotes, // Simplified - using total votes as unique voters
        options: transformedOptions,
        markers: poll.markers || {}, // Include markers data (contains milestones)
        defaultFilter: poll.defaultFilter || 'glo_bal', // Include defaultFilter data
        locationFilter: {
          type: poll.locationFilterType,
          locations: poll.locationFilterLocations || [],
          isActive: poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0,
          totalVotes: totalVotes,
          filteredVotes: totalVotes,
          filteredOutVotes: 0
        }
      };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching poll:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      pollNumber: await params.then(p => p.pollNumber)
    });
    return NextResponse.json(
      { error: 'Failed to fetch poll' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      options,
      visibility,
      categoryIds,
      endDate,
      youtubeUrl,
      isAnonymous,
      imageUrl,
    } = body;

    // Validate required fields
    if (!title?.trim()) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    if (!endDate) {
      return NextResponse.json(
        { error: 'End date is required' },
        { status: 400 }
      );
    }

    // Validate end date is in the future
    const endDateObj = new Date(endDate);
    const now = new Date();
    if (isNaN(endDateObj.getTime())) {
      return NextResponse.json(
        { error: 'Invalid end date format' },
        { status: 400 }
      );
    }
    
    if (endDateObj <= now) {
      return NextResponse.json(
        { error: 'End date must be in the future' },
        { status: 400 }
      );
    }

    // Validate options
    if (!options || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 options are required' },
        { status: 400 }
      );
    }

    if (options.some(opt => !opt.text?.trim())) {
      return NextResponse.json(
        { error: 'All options must have text' },
        { status: 400 }
      );
    }

    // Find the poll by secureHash first, then by userPollNumber
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, userId: true, status: true },
    });

    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: { userPollNumber: pollNumber },
        select: { id: true, userId: true, status: true },
      });
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Check if the user owns the poll
    if (poll.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only allow editing draft polls or polls that haven't started
    if (poll.status !== 'draft') {
      return NextResponse.json(
        { error: 'Only draft polls can be edited' },
        { status: 400 }
      );
    }

    // Update the poll
    const updatedPoll = await prisma.$transaction(async (tx) => {
      // Update poll details
      const updatedPoll = await tx.poll.update({
        where: { id: poll.id },
        data: {
          title: title.trim(),
          description: description?.trim() || '',
          endDate: endDateObj,
          youtubeUrl: youtubeUrl?.trim() || null,
          isAnonymous: isAnonymous || false,
          imageUrl: imageUrl || null,
          visibility: visibility || 'public',
          updatedAt: new Date(),
        },
      });

      // Update options
      if (options && options.length > 0) {
        // Delete existing options
        await tx.option.deleteMany({
          where: { pollNumber: pollNumber },
        });

        // Create new options
        await tx.option.createMany({
          data: options.map((opt, index) => ({
            text: opt.text.trim(),
            color: opt.color || '#4F46E5',
            pollNumber: pollNumber,
          })),
        });
      }

      // Update categories if provided
      if (categoryIds && categoryIds.length > 0) {
        // Filter out invalid category IDs (like 'temp')
        const validCategoryIds = categoryIds.filter(id => 
          id && id !== 'temp' && /^[0-9a-fA-F]{24}$/.test(id)
        );
        
        if (validCategoryIds.length > 0) {
          // Delete existing category relationships
          await tx.pollCategory.deleteMany({
            where: { pollId: poll.id }
          });
          
          // Create new category relationships
          await tx.pollCategory.createMany({
            data: validCategoryIds.map(categoryId => ({
              pollId: poll.id,
              categoryId: categoryId
            }))
          });
        } else {
          // Clear categories if no valid IDs
          await tx.pollCategory.deleteMany({
            where: { pollId: poll.id }
          });
        }
      }

      return updatedPoll;
    });

    return NextResponse.json({
      success: true,
      poll: updatedPoll,
    });
  } catch (error) {
    console.error('Error updating poll:', error);
    return NextResponse.json(
      { error: 'Failed to update poll' },
      { status: 500 }
    );
  }
} 